<?php

declare(strict_types=1);

namespace App\Service\EditorVideo;

use App\DataObject\ArquivoUploadManualDTO;
use App\DataObject\EditorVideo\EnviarSaidaProjetoBibliotecaDTO;
use App\DataObject\EditorVideo\RenomearProjetoVideoDTO;
use App\DataObject\EditorVideo\SalvarProjetoVideoDTO;
use App\DataObject\EditorVideo\SessaoEditorVideo;
use App\DataObject\EditorVideo\TrechoEdicaoVideoDTO;
use App\Entity\MediaItem;
use App\Entity\ProjetoEditorVideo;
use App\Entity\Usuario;
use App\Enum\DestinoExportacaoVideo;
use App\Exception\EditorVideo\EditorVideoException;
use App\Interface\ArmazemEditorVideoInterface;
use App\Interface\ArmazemProjetosVideoInterface;
use App\Interface\ArmazenamentoInterface;
use App\Interface\RenderizadorVideoInterface;
use App\Repository\MediaItemRepository;
use App\Repository\ProjetoEditorVideoRepository;
use App\Service\Categoria\CategoriaService;
use App\Service\MediaItem\AplicarMetadataArquivoService;
use App\Service\MediaItem\Upload\DetectorDataCapturaService;
use App\Service\MediaItem\UploadManualService;
use App\Support\MetadataKeys;

final readonly class GerenciarProjetosEditorVideoService
{
    private const string FUSO_HORARIO = 'America/Sao_Paulo';
    private const string FORMATO_DATA_COMPLETA = 'Y-m-d H:i:s';
    private const string MIME_VIDEO_PADRAO = 'video/mp4';

    public function __construct(
        private ProjetoEditorVideoRepository $projetoRepository,
        private ArmazemEditorVideoInterface $armazemSessoes,
        private ArmazemProjetosVideoInterface $armazemProjetos,
        private ArmazenamentoInterface $armazenamento,
        private RenderizadorVideoInterface $renderizador,
        private MediaItemRepository $mediaItemRepository,
        private CategoriaService $categoriaService,
        private UploadManualService $uploadManualService,
        private DetectorDataCapturaService $detectorData,
        private AplicarMetadataArquivoService $aplicarMetadataArquivo,
        private GerarPreviaCorVideoService $gerarPreviaCor,
    ) {
    }

    /**
     * @return list<ProjetoEditorVideo>
     */
    public function listar(Usuario $usuario, ?string $busca = null): array
    {
        return $this->projetoRepository->listarDoUsuario($usuario, $busca);
    }

    public function buscar(Usuario $usuario, string $uuid): ProjetoEditorVideo
    {
        $projeto = $this->projetoRepository->buscarDoUsuario($uuid, $usuario);
        if (null === $projeto) {
            throw EditorVideoException::projetoNaoEncontrado();
        }

        return $projeto;
    }

    public function salvarRascunho(Usuario $usuario, string $sessaoId, SalvarProjetoVideoDTO $dto): ProjetoEditorVideo
    {
        $sessao = $this->armazemSessoes->buscar($usuario, $sessaoId);
        $caminhoOrigem = $this->armazemSessoes->caminhoArquivoOrigem($sessao);
        if (!$this->armazenamento->existe($caminhoOrigem)) {
            throw EditorVideoException::sessaoNaoEncontrada();
        }

        $duracaoFinal = 0.0;
        foreach ($dto->trechos as $trecho) {
            $duracaoFinal += $trecho->duracaoSegundos();
        }
        $duracaoFinal = round($duracaoFinal / max(0.25, $dto->ajustes->velocidade), 2);

        $configuracao = [
            'modo' => $dto->modo->value,
            'destino' => DestinoExportacaoVideo::ApenasBaixar->value,
            'nomeBase' => $dto->titulo,
            'trechos' => array_map(static fn (TrechoEdicaoVideoDTO $item): array => $item->paraArray(), $dto->trechos),
            'ajustes' => $dto->ajustes->paraArray(),
            'categoriaId' => null,
            'dataCaptura' => $dto->dataCaptura,
            'intervaloMinutosClipes' => $dto->intervaloMinutosClipes,
        ];

        $projetoUuidAlvo = $dto->projetoUuid ?? $sessao->projetoUuid;
        $projeto = null !== $projetoUuidAlvo
            ? $this->projetoRepository->buscarDoUsuario($projetoUuidAlvo, $usuario)
            : null;

        if (null === $projeto) {
            $projeto = new ProjetoEditorVideo(
                usuario: $usuario,
                titulo: $dto->titulo,
                modo: $dto->modo,
                destino: DestinoExportacaoVideo::ApenasBaixar,
                configuracao: $configuracao,
                duracaoOriginalSegundos: $sessao->duracaoSegundos ?? 0.0,
                duracaoFinalSegundos: $duracaoFinal,
                largura: $sessao->largura ?? 0,
                altura: $sessao->altura ?? 0,
                temAudio: $sessao->temAudio,
                tamanhoOrigemBytes: $sessao->tamanhoBytes,
                totalTrechos: count($dto->trechos),
                mediaItemOrigemUuid: $sessao->mediaItemOrigemUuid,
            );
        } else {
            $projeto->atualizarConfiguracao(
                titulo: $dto->titulo,
                modo: $dto->modo,
                destino: $projeto->destino(),
                configuracao: $configuracao,
                duracaoOriginalSegundos: $sessao->duracaoSegundos ?? $projeto->duracaoOriginalSegundos(),
                duracaoFinalSegundos: $duracaoFinal,
                largura: $sessao->largura ?? $projeto->largura(),
                altura: $sessao->altura ?? $projeto->altura(),
                temAudio: $sessao->temAudio,
                tamanhoOrigemBytes: $sessao->tamanhoBytes > 0 ? $sessao->tamanhoBytes : $projeto->tamanhoOrigemBytes(),
                totalTrechos: count($dto->trechos),
            );
        }

        $usuarioId = (int) $usuario->getId();
        $projetoUuid = $projeto->uuidTexto();

        if (null === $sessao->mediaItemOrigemUuid && !$projeto->isPossuiOrigemLocal()) {
            $arquivoOrigem = $this->armazemProjetos->garantirOrigemProjeto($usuarioId, $projetoUuid, $caminhoOrigem, $sessao->nome);
            $projeto->definirArquivoOrigem($arquivoOrigem);
        }

        if (!$projeto->isPossuiMiniatura()) {
            $caminhoMiniatura = $this->armazemProjetos->caminhoParaMiniatura($usuarioId, $projetoUuid);
            if ($this->renderizador->gerarMiniatura($caminhoOrigem, $caminhoMiniatura)) {
                $projeto->definirArquivoMiniatura('miniatura.jpg');
            }
        }

        $this->projetoRepository->salvar($projeto);
        $sessao->vincularProjeto($projetoUuid);
        $this->armazemSessoes->salvar($sessao);

        return $projeto;
    }

    /**
     * @return array{sessao: SessaoEditorVideo, projeto: ProjetoEditorVideo}
     */
    public function abrirSessaoDeProjeto(Usuario $usuario, string $uuid): array
    {
        $projeto = $this->buscar($usuario, $uuid);
        $caminhoOrigem = $this->resolverCaminhoVideoOrigem($usuario, $projeto);

        $this->armazemSessoes->limparAbandonadas();
        $metadata = $this->renderizador->inspecionar($caminhoOrigem);
        $tamanhoBytes = is_file($caminhoOrigem) ? (int) filesize($caminhoOrigem) : $projeto->tamanhoOrigemBytes();

        $sessao = $this->armazemSessoes->criarDeProjeto(
            usuario: $usuario,
            projetoUuid: $projeto->uuidTexto(),
            mediaItemOrigemUuid: $projeto->mediaItemOrigemUuid(),
            caminhoOrigem: $caminhoOrigem,
            nome: $projeto->titulo(),
            tamanhoBytes: max(1, $tamanhoBytes),
            tipoMime: self::MIME_VIDEO_PADRAO,
        );
        $sessao->registrarInspecao($metadata);
        $this->armazemSessoes->salvar($sessao);
        $this->gerarPreviaCor->agendarSeNecessario($sessao);

        return [
            'sessao' => $sessao,
            'projeto' => $projeto,
        ];
    }

    public function renomear(Usuario $usuario, string $uuid, RenomearProjetoVideoDTO $dto): ProjetoEditorVideo
    {
        $projeto = $this->buscar($usuario, $uuid);
        $projeto->renomear($dto->titulo);
        $this->projetoRepository->salvar($projeto);

        return $projeto;
    }

    public function excluir(Usuario $usuario, string $uuid): void
    {
        $projeto = $this->buscar($usuario, $uuid);
        $this->armazemProjetos->removerPastaProjeto((int) $usuario->getId(), $projeto->uuidTexto());
        $this->projetoRepository->remover($projeto);
    }

    public function caminhoVideoOrigem(Usuario $usuario, string $uuid): string
    {
        $projeto = $this->buscar($usuario, $uuid);

        return $this->resolverCaminhoVideoOrigem($usuario, $projeto);
    }

    /**
     * @return array{caminho: string, nomeArquivo: string}
     */
    public function caminhoArquivoSaida(Usuario $usuario, string $uuid, int $indice): array
    {
        $projeto = $this->buscar($usuario, $uuid);
        $saida = $projeto->saidaPorIndice($indice);
        if (null === $saida || !is_string($saida['arquivo'] ?? null)) {
            throw EditorVideoException::arquivoSaidaNaoEncontrado();
        }

        $caminho = $this->armazemProjetos->caminhoFisico((int) $usuario->getId(), $projeto->uuidTexto(), $saida['arquivo']);
        if (!is_file($caminho)) {
            throw EditorVideoException::arquivoSaidaNaoEncontrado();
        }

        return [
            'caminho' => $caminho,
            'nomeArquivo' => is_string($saida['nomeArquivo'] ?? null) ? $saida['nomeArquivo'] : 'video_editado.mp4',
        ];
    }

    public function caminhoMiniatura(Usuario $usuario, string $uuid): ?string
    {
        $projeto = $this->buscar($usuario, $uuid);
        if (!$projeto->isPossuiMiniatura() || null === $projeto->arquivoMiniatura()) {
            return null;
        }

        $caminho = $this->armazemProjetos->caminhoFisico((int) $usuario->getId(), $projeto->uuidTexto(), $projeto->arquivoMiniatura());

        return is_file($caminho) ? $caminho : null;
    }

    public function enviarSaidaParaBiblioteca(
        Usuario $usuario,
        string $uuid,
        int $indice,
        EnviarSaidaProjetoBibliotecaDTO $dto,
    ): MediaItem {
        $projeto = $this->buscar($usuario, $uuid);
        if (null !== $dto->categoriaId && '' !== trim($dto->categoriaId)) {
            $this->categoriaService->buscarDoUsuario($dto->categoriaId, $usuario);
        }

        $arquivo = $this->caminhoArquivoSaida($usuario, $uuid, $indice);
        $nomeInterno = sprintf('%s_%s.mp4', pathinfo($arquivo['nomeArquivo'], PATHINFO_FILENAME), bin2hex(random_bytes(3)));
        $caminhoIngestao = $this->armazemProjetos->copiarParaAguardandoCategoria($arquivo['caminho'], $nomeInterno);

        $dataCaptura = null !== $dto->dataCaptura && '' !== trim($dto->dataCaptura)
            ? (new \DateTimeImmutable($dto->dataCaptura))->setTimezone(new \DateTimeZone(self::FUSO_HORARIO))
            : new \DateTimeImmutable('now', new \DateTimeZone(self::FUSO_HORARIO));
        $dataFormatada = $dataCaptura->format(self::FORMATO_DATA_COMPLETA);
        $this->aplicarMetadataArquivo->aplicarEmArquivo($caminhoIngestao, $dataFormatada);

        $metadata = $this->detectorData->detectar($caminhoIngestao, $arquivo['nomeArquivo'], null, $dataFormatada);
        if (null !== $projeto->mediaItemOrigemUuid()) {
            $metadata[MetadataKeys::EDITADO_DE_UUID] = $projeto->mediaItemOrigemUuid();
        }

        $resultado = $this->uploadManualService->processarArquivo(new ArquivoUploadManualDTO(
            caminhoArquivo: $caminhoIngestao,
            nomeOriginal: $arquivo['nomeArquivo'],
            categoriaId: null !== $dto->categoriaId && '' !== trim($dto->categoriaId) ? $dto->categoriaId : null,
            metadata: $metadata,
        ), $usuario);

        $mediaItem = $resultado->mediaItem();
        $mediaItemUuid = $mediaItem->uuid()?->toString();
        if (null !== $mediaItemUuid && '' !== $mediaItemUuid) {
            $projeto->vincularMediaItemNaSaida($indice, $mediaItemUuid);
            $this->projetoRepository->salvar($projeto);
        }

        return $mediaItem;
    }

    private function resolverCaminhoVideoOrigem(Usuario $usuario, ProjetoEditorVideo $projeto): string
    {
        if ($projeto->isPossuiOrigemLocal() && null !== $projeto->arquivoOrigem()) {
            $caminhoLocal = $this->armazemProjetos->caminhoFisico((int) $usuario->getId(), $projeto->uuidTexto(), $projeto->arquivoOrigem());
            if (is_file($caminhoLocal)) {
                return $caminhoLocal;
            }
        }

        if (null !== $projeto->mediaItemOrigemUuid()) {
            $mediaItem = $this->mediaItemRepository->buscarDoUsuario($projeto->mediaItemOrigemUuid(), $usuario);
            $caminhoMidia = $mediaItem?->caminhoLocal();
            if (null !== $caminhoMidia && $this->armazenamento->existe($caminhoMidia)) {
                return $caminhoMidia;
            }
        }

        throw EditorVideoException::videoOrigemIndisponivel();
    }
}
