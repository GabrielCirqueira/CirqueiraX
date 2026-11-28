<?php

declare(strict_types=1);

namespace App\Service\Distribuicao;

use App\Entity\MediaItem;
use App\Enum\StatusMediaItem;
use App\Exception\Categoria\CategoriaException;
use App\Exception\MediaItem\MediaItemException;
use App\Interface\ArmazenamentoInterface;
use App\Repository\CategoriaRepository;
use App\Repository\MediaItemRepository;
use App\Service\MediaItem\AplicarMetadataArquivoService;
use App\Service\MediaItem\Upload\ArmazemSessoesUploadService;
use App\Support\TextoUtil;

final readonly class DistribuirLocalService
{
    public function __construct(
        private MediaItemRepository $mediaItemRepository,
        private CategoriaRepository $categoriaRepository,
        private ArmazenamentoInterface $armazenamentoClient,
        private AplicarMetadataArquivoService $aplicarMetadataArquivoService,
        private ArmazemSessoesUploadService $armazemSessoesUpload,
        private string $mediaStoragePath = './var/storage',
        private string $projectDir = '',
    ) {
    }

    public function executar(string $mediaItemUuid): MediaItem
    {
        $mediaItem = $this->mediaItemRepository->buscarPorUuid($mediaItemUuid);
        if (null === $mediaItem) {
            throw MediaItemException::midiaNaoEncontradaPorUuid();
        }

        $categoriaId = $mediaItem->categoriaId();
        if (TextoUtil::estaEmBranco($categoriaId)) {
            throw MediaItemException::categoriaDesejadaNaoDefinida();
        }

        $categoria = $this->categoriaRepository->buscarPorUuid((string) $categoriaId);
        if (null === $categoria) {
            throw CategoriaException::categoriaNaoEncontrada();
        }

        $caminhoOrigem = $mediaItem->caminhoLocal();
        if (TextoUtil::estaEmBranco($caminhoOrigem) || !file_exists((string) $caminhoOrigem)) {
            throw MediaItemException::arquivoDeOrigemNaoEncontrado();
        }

        $baseStorage = $this->resolverBaseStorage();

        $diretorioDestino = rtrim($baseStorage, '/').'/'.$categoria->diretorioRelativo();
        $this->armazenamentoClient->criarDiretorio($diretorioDestino);

        $nomeArquivo = basename((string) $caminhoOrigem);
        $caminhoDestinoFinal = $diretorioDestino.'/'.$nomeArquivo;

        if ($caminhoOrigem !== $caminhoDestinoFinal) {
            $this->levarParaCategoria((string) $caminhoOrigem, $caminhoDestinoFinal);
        }

        $mediaItem->setCaminhoLocal($caminhoDestinoFinal);
        $this->aplicarMetadataArquivoService->aplicarEmMediaItem($mediaItem);

        $mediaItem->transicionarPara(StatusMediaItem::DISTRIBUIDO_LOCAL);
        $this->mediaItemRepository->salvar($mediaItem);

        return $mediaItem;
    }

    /**
     * Arquivo que já está no armazenamento (pasta de espera do envio manual ou outra categoria) é movido,
     * para não deixar uma cópia de gigas para trás. O que vem de fora (ex.: var/downloads) continua copiado,
     * porque a origem ainda é usada pela tela de Downloads.
     */
    private function levarParaCategoria(string $caminhoOrigem, string $caminhoDestino): void
    {
        $dentroDoArmazenamento = str_starts_with($caminhoOrigem, rtrim($this->resolverBaseStorage(), '/').'/');
        if ($dentroDoArmazenamento || $this->armazemSessoesUpload->ehArquivoDoUpload($caminhoOrigem)) {
            $this->armazenamentoClient->mover($caminhoOrigem, $caminhoDestino);

            return;
        }

        $this->armazenamentoClient->copiar($caminhoOrigem, $caminhoDestino);
    }

    private function resolverBaseStorage(): string
    {
        $baseStorage = str_starts_with($this->mediaStoragePath, '/')
            ? $this->mediaStoragePath
            : rtrim($this->projectDir, '/').'/'.ltrim($this->mediaStoragePath, './');

        if (!is_dir($baseStorage) && '' !== $this->projectDir && is_dir($this->projectDir.'/var/storage')) {
            return $this->projectDir.'/var/storage';
        }

        return $baseStorage;
    }
}
