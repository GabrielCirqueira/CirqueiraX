<?php

declare(strict_types=1);

namespace App\Service\MediaItem;

use App\Entity\MediaItem;
use App\Entity\Usuario;
use App\Exception\MediaItem\MediaItemException;
use App\Infra\Zip\ArquivoParaZip;
use App\Infra\Zip\EscritorZipEmFluxo;
use App\Interface\ArmazenamentoInterface;
use App\Repository\MediaItemRepository;
use App\Support\MetadataKeys;
use Psr\Cache\CacheItemPoolInterface;

/**
 * Baixar vários itens de uma vez num .zip. Em dois passos: o pedido guarda a seleção por alguns minutos
 * e devolve um id; o download usa esse id com o token na URL, para o navegador baixar sozinho
 * (com barra de progresso) sem carregar gigabytes na memória da aba.
 */
final readonly class BaixarVariosZipService
{
    public const int LIMITE_ITENS = 500;
    private const int VALIDADE_PEDIDO_SEGUNDOS = 900;
    private const string PREFIXO_CACHE = 'zip_midias_';
    private const int TAMANHO_MAXIMO_NOME = 80;
    private const string EXTENSAO_PADRAO = 'mp4';

    public function __construct(
        private MediaItemRepository $mediaItemRepository,
        private ArmazenamentoInterface $armazenamentoClient,
        private EscritorZipEmFluxo $escritorZip,
        private CacheItemPoolInterface $cache,
    ) {
    }

    /**
     * @param list<string> $uuids
     *
     * @return array{id: string, quantidade: int, tamanhoBytes: int, ignorados: int}
     */
    public function preparar(Usuario $usuario, array $uuids): array
    {
        $uuids = array_values(array_unique(array_filter($uuids, 'is_string')));
        if ([] === $uuids) {
            throw MediaItemException::nenhumItemParaZip();
        }
        if (count($uuids) > self::LIMITE_ITENS) {
            throw MediaItemException::itensDemaisParaZip(self::LIMITE_ITENS);
        }

        $arquivos = $this->montarArquivos($usuario, $uuids);
        if ([] === $arquivos) {
            throw MediaItemException::nenhumArquivoDisponivelParaZip();
        }

        $id = bin2hex(random_bytes(16));
        $item = $this->cache->getItem(self::PREFIXO_CACHE.$id);
        $item->set(['usuarioId' => $usuario->getId(), 'uuids' => $uuids]);
        $item->expiresAfter(self::VALIDADE_PEDIDO_SEGUNDOS);
        $this->cache->save($item);

        return [
            'id' => $id,
            'quantidade' => count($arquivos),
            'tamanhoBytes' => $this->escritorZip->tamanhoTotal($arquivos),
            'ignorados' => count($uuids) - count($arquivos),
        ];
    }

    /**
     * @return list<ArquivoParaZip>
     */
    public function arquivosDoPedido(Usuario $usuario, string $id): array
    {
        $item = 1 === preg_match('/^[a-f0-9]{32}$/', $id) ? $this->cache->getItem(self::PREFIXO_CACHE.$id) : null;
        $pedido = null !== $item && $item->isHit() ? $item->get() : null;
        if (!is_array($pedido) || ($pedido['usuarioId'] ?? null) !== $usuario->getId()) {
            throw MediaItemException::pedidoZipExpirado();
        }

        /** @var list<string> $uuids */
        $uuids = $pedido['uuids'];

        return $this->montarArquivos($usuario, $uuids);
    }

    /**
     * @param list<ArquivoParaZip> $arquivos
     */
    public function tamanhoTotal(array $arquivos): int
    {
        return $this->escritorZip->tamanhoTotal($arquivos);
    }

    /**
     * @param list<ArquivoParaZip>   $arquivos
     * @param callable(string): void $escrever
     */
    public function escrever(array $arquivos, callable $escrever): void
    {
        $this->escritorZip->escrever($arquivos, $escrever);
    }

    /**
     * @param list<string> $uuids
     *
     * @return list<ArquivoParaZip>
     */
    private function montarArquivos(Usuario $usuario, array $uuids): array
    {
        $arquivos = [];
        $nomesUsados = [];

        foreach ($uuids as $uuid) {
            $mediaItem = $this->mediaItemRepository->buscarDoUsuario($uuid, $usuario);
            $caminho = $mediaItem?->caminhoLocal();
            if (null === $mediaItem || null === $caminho || '' === $caminho || !$this->armazenamentoClient->existe($caminho) || !is_file($caminho)) {
                continue;
            }

            $nome = $this->nomeUnico($this->nomeNoZip($mediaItem, $caminho), $nomesUsados);
            $nomesUsados[$nome] = true;
            $arquivos[] = new ArquivoParaZip(
                caminho: $caminho,
                nome: $nome,
                tamanhoBytes: (int) filesize($caminho),
                modificadoEm: $mediaItem->dataExibicao()->getTimestamp(),
            );
        }

        return $arquivos;
    }

    private function nomeNoZip(MediaItem $mediaItem, string $caminho): string
    {
        $titulo = (string) ($mediaItem->metadata()[MetadataKeys::TITULO] ?? '');
        $limpo = trim((string) preg_replace(['/[\\\\\/:*?"<>|\x00-\x1F]+/u', '/\s+/u'], [' ', ' '], $titulo));
        $limpo = '' === $limpo ? pathinfo($caminho, PATHINFO_FILENAME) : mb_substr($limpo, 0, self::TAMANHO_MAXIMO_NOME);
        $extensao = strtolower(pathinfo($caminho, PATHINFO_EXTENSION)) ?: self::EXTENSAO_PADRAO;

        return rtrim($limpo, ' .').'.'.$extensao;
    }

    /**
     * @param array<string, true> $nomesUsados
     */
    private function nomeUnico(string $nome, array $nomesUsados): string
    {
        if (!isset($nomesUsados[$nome])) {
            return $nome;
        }

        $base = pathinfo($nome, PATHINFO_FILENAME);
        $extensao = pathinfo($nome, PATHINFO_EXTENSION);
        $numero = 2;
        while (isset($nomesUsados[sprintf('%s (%d).%s', $base, $numero, $extensao)])) {
            ++$numero;
        }

        return sprintf('%s (%d).%s', $base, $numero, $extensao);
    }
}
