<?php

declare(strict_types=1);

namespace App\Service\Video;

use App\Entity\MediaItem;
use App\Entity\Usuario;
use App\Enum\OrigemMedia;
use App\Exception\Video\PedidoDownloadException;
use App\Exception\Video\YtDlpException;
use App\Message\BaixarVideoMessage;
use App\Support\MetadataKeys;
use Psr\Cache\CacheItemPoolInterface;
use Symfony\Component\Messenger\MessageBusInterface;

final readonly class PedidoDownloadService
{
    public const string STATUS_NA_FILA = 'na_fila';
    public const string STATUS_BAIXANDO = 'baixando';
    public const string STATUS_CONCLUIDO = 'concluido';
    public const string STATUS_ERRO = 'erro';

    private const string PREFIXO_CACHE = 'pedido_download.';
    private const int VALIDADE_SEGUNDOS = 172800;

    public function __construct(
        private ValidadorUrlPlataforma $validadorUrl,
        private MessageBusInterface $messageBus,
        private CacheItemPoolInterface $cache,
    ) {
    }

    /**
     * @return array<string, mixed>
     */
    public function solicitar(Usuario $usuario, string $url, ?string $categoriaId): array
    {
        if (!$this->validadorUrl->ehUrlSuportada($url)) {
            throw YtDlpException::urlInvalidaOuNaoSuportada($url);
        }

        $id = bin2hex(random_bytes(16));
        $agora = (new \DateTimeImmutable())->format(\DateTimeInterface::ATOM);
        $estado = [
            'id' => $id,
            'usuarioId' => $usuario->getId(),
            'url' => $url,
            'status' => self::STATUS_NA_FILA,
            'erro' => null,
            'titulo' => null,
            'mediaItemUuid' => null,
            'criadoEm' => $agora,
            'atualizadoEm' => $agora,
        ];
        $this->salvar($id, $estado);

        $this->messageBus->dispatch(new BaixarVideoMessage(
            usuarioId: (int) $usuario->getId(),
            url: $url,
            origem: OrigemMedia::DOWNLOAD,
            categoriaId: $categoriaId,
            pedidoId: $id,
        ));

        return $this->semDadosInternos($estado);
    }

    /**
     * @return array<string, mixed>
     */
    public function consultar(Usuario $usuario, string $id): array
    {
        $estado = $this->ler($id);
        if (null === $estado || ($estado['usuarioId'] ?? null) !== $usuario->getId()) {
            throw PedidoDownloadException::pedidoNaoEncontrado();
        }

        return $this->semDadosInternos($estado);
    }

    public function registrarAndamento(string $id): void
    {
        $this->atualizar($id, ['status' => self::STATUS_BAIXANDO]);
    }

    public function registrarConclusao(string $id, MediaItem $mediaItem): void
    {
        $titulo = $mediaItem->metadata()[MetadataKeys::TITULO] ?? null;
        $this->atualizar($id, [
            'status' => self::STATUS_CONCLUIDO,
            'erro' => null,
            'titulo' => is_string($titulo) ? $titulo : null,
            'mediaItemUuid' => $mediaItem->uuid()?->toString(),
        ]);
    }

    public function registrarErro(string $id, string $mensagem): void
    {
        $this->atualizar($id, ['status' => self::STATUS_ERRO, 'erro' => $mensagem]);
    }

    /**
     * @param array<string, mixed> $mudancas
     */
    private function atualizar(string $id, array $mudancas): void
    {
        $estado = $this->ler($id);
        if (null === $estado) {
            return;
        }

        $mudancas['atualizadoEm'] = (new \DateTimeImmutable())->format(\DateTimeInterface::ATOM);
        $this->salvar($id, array_merge($estado, $mudancas));
    }

    /**
     * @return array<string, mixed>|null
     */
    private function ler(string $id): ?array
    {
        if (1 !== preg_match('/^[a-f0-9]{32}$/', $id)) {
            return null;
        }

        $item = $this->cache->getItem(self::PREFIXO_CACHE.$id);
        $estado = $item->isHit() ? $item->get() : null;

        return is_array($estado) ? $estado : null;
    }

    /**
     * @param array<string, mixed> $estado
     */
    private function salvar(string $id, array $estado): void
    {
        $item = $this->cache->getItem(self::PREFIXO_CACHE.$id);
        $item->set($estado);
        $item->expiresAfter(self::VALIDADE_SEGUNDOS);
        $this->cache->save($item);
    }

    /**
     * @param array<string, mixed> $estado
     *
     * @return array<string, mixed>
     */
    private function semDadosInternos(array $estado): array
    {
        unset($estado['usuarioId']);

        return $estado;
    }
}
