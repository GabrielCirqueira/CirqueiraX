<?php

declare(strict_types=1);

namespace App\Service\EditorVideo;

use App\DataObject\ArquivoUploadManualDTO;
use App\DataObject\EditorVideo\ExportarEdicaoVideoDTO;
use App\DataObject\EditorVideo\SessaoEditorVideo;
use App\DataObject\EditorVideo\TrechoEdicaoVideoDTO;
use App\Domain\EditorVideo\RegrasEditorVideo;
use App\Entity\ProjetoEditorVideo;
use App\Entity\Usuario;
use App\Exception\EditorVideo\EditorVideoException;
use App\Interface\ArmazemEditorVideoInterface;
use App\Interface\ArmazemProjetosVideoInterface;
use App\Interface\RenderizadorVideoInterface;
use App\Repository\ProjetoEditorVideoRepository;
use App\Repository\UsuarioRepository;
use App\Service\MediaItem\AplicarMetadataArquivoService;
use App\Service\MediaItem\Upload\DetectorDataCapturaService;
use App\Service\MediaItem\UploadManualService;
use App\Support\MetadataKeys;
use DateInterval;
use DateTimeImmutable;
use DateTimeZone;
use DomainException;
use Psr\Log\LoggerInterface;
use Throwable;

final readonly class ProcessarEdicaoVideoService
{
    private const string FUSO_HORARIO = 'America/Sao_Paulo';
    private const string FORMATO_DATA_SUFIXO = 'Ymd_His';
    private const string FORMATO_DATA_COMPLETA = 'Y-m-d H:i:s';
    private const string EXTENSAO_SAIDA = 'mp4';

    public function __construct(
        private ArmazemEditorVideoInterface $armazem,
        private ArmazemProjetosVideoInterface $armazemProjetos,
        private RenderizadorVideoInterface $renderizador,
        private UsuarioRepository $usuarioRepository,
        private ProjetoEditorVideoRepository $projetoRepository,
        private UploadManualService $uploadManualService,
        private DetectorDataCapturaService $detectorData,
        private AplicarMetadataArquivoService $aplicarMetadataArquivo,
        private LoggerInterface $logger,
    ) {
    }

    public function executar(int $usuarioId, string $sessaoId): void
    {
        $sessao = $this->armazem->buscarPorDono($usuarioId, $sessaoId);
        if (!$sessao->status->isEmAndamento() || null === $sessao->especificacaoExportacao) {
            return;
        }

        $usuario = $this->usuarioRepository->buscarPorId($usuarioId);
        if (null === $usuario) {
            $this->armazem->remover($sessao);

            return;
        }

        try {
            $resultado = $this->renderizarEPersistir($sessao, $usuario, $sessao->especificacaoExportacao);
            $sessao->concluirExportacao(
                $resultado['midiasUuids'],
                $resultado['projetoUuid'],
                $resultado['arquivosGerados'],
            );
        } catch (DomainException $erro) {
            $this->logger->warning('Erro de domínio ao processar edição de vídeo.', ['sessao' => $sessao->id, 'erro' => $erro->getMessage()]);
            $sessao->registrarErro($erro->getMessage());
        } catch (Throwable $erro) {
            $this->logger->error('Falha inesperada ao processar edição de vídeo.', ['sessao' => $sessao->id, 'erro' => $erro->getMessage()]);
            $sessao->registrarErro('Não foi possível renderizar o vídeo editado.');
        }

        $this->armazem->salvar($sessao);
    }

    /**
     * @return array{midiasUuids: list<string>, projetoUuid: string, arquivosGerados: list<array<string, mixed>>}
     */
    private function renderizarEPersistir(SessaoEditorVideo $sessao, Usuario $usuario, ExportarEdicaoVideoDTO $especificacao): array
    {
        $caminhoOrigem = $this->armazem->caminhoArquivoOrigem($sessao);
        $projeto = $this->prepararProjeto($sessao, $usuario, $especificacao, $caminhoOrigem);
        $usuarioId = (int) $usuario->getId();
        $projetoUuid = $projeto->uuidTexto();

        $this->armazemProjetos->limparSaidasAntigas($usuarioId, $projetoUuid);

        $saidas = $especificacao->modo->isUnir()
            ? [$this->renderizarVideoUnido($sessao, $usuario, $projeto, $especificacao, $caminhoOrigem)]
            : $this->renderizarClipesSeparados($sessao, $usuario, $projeto, $especificacao, $caminhoOrigem);

        $primeiroCaminho = $saidas[0]['caminhoFisico'] ?? null;
        if (is_string($primeiroCaminho) && is_file($primeiroCaminho)) {
            $caminhoMiniatura = $this->armazemProjetos->caminhoParaMiniatura($usuarioId, $projetoUuid);
            if ($this->renderizador->gerarMiniatura($primeiroCaminho, $caminhoMiniatura)) {
                $projeto->definirArquivoMiniatura('miniatura.jpg');
            }
        }

        $registrosSaida = [];
        $midiasUuids = [];
        $arquivosGerados = [];

        foreach ($saidas as $item) {
            $registrosSaida[] = [
                'indice' => $item['indice'],
                'nomeArquivo' => $item['nomeArquivo'],
                'arquivo' => $item['arquivoRelativo'],
                'tamanhoBytes' => $item['tamanhoBytes'],
                'duracaoSegundos' => $item['duracaoSegundos'],
                'mediaItemUuid' => $item['mediaItemUuid'],
            ];
            $arquivosGerados[] = [
                'indice' => $item['indice'],
                'nomeArquivo' => $item['nomeArquivo'],
                'tamanhoBytes' => $item['tamanhoBytes'],
                'duracaoSegundos' => $item['duracaoSegundos'],
                'mediaItemUuid' => $item['mediaItemUuid'],
            ];
            if (null !== $item['mediaItemUuid']) {
                $midiasUuids[] = $item['mediaItemUuid'];
            }
        }

        $projeto->registrarSaidas($registrosSaida);
        $this->projetoRepository->salvar($projeto);

        return [
            'midiasUuids' => $midiasUuids,
            'projetoUuid' => $projetoUuid,
            'arquivosGerados' => $arquivosGerados,
        ];
    }

    private function prepararProjeto(
        SessaoEditorVideo $sessao,
        Usuario $usuario,
        ExportarEdicaoVideoDTO $especificacao,
        string $caminhoOrigem,
    ): ProjetoEditorVideo {
        $duracaoFinal = $this->calcularDuracaoFinal($especificacao);
        $configuracao = $especificacao->paraArray();
        $titulo = trim($especificacao->nomeBase);
        if ('' === $titulo) {
            $titulo = $sessao->nome;
        }

        $projetoUuidExistente = $especificacao->projetoUuid ?? $sessao->projetoUuid;
        $projeto = null !== $projetoUuidExistente
            ? $this->projetoRepository->buscarDoUsuario($projetoUuidExistente, $usuario)
            : null;

        if (null === $projeto) {
            $projeto = new ProjetoEditorVideo(
                usuario: $usuario,
                titulo: $titulo,
                modo: $especificacao->modo,
                destino: $especificacao->destino,
                configuracao: $configuracao,
                duracaoOriginalSegundos: $sessao->duracaoSegundos ?? 0.0,
                duracaoFinalSegundos: $duracaoFinal,
                largura: $sessao->largura ?? 0,
                altura: $sessao->altura ?? 0,
                temAudio: $sessao->temAudio,
                tamanhoOrigemBytes: $sessao->tamanhoBytes,
                totalTrechos: count($especificacao->trechos),
                mediaItemOrigemUuid: $sessao->mediaItemOrigemUuid,
            );
        } else {
            $projeto->atualizarConfiguracao(
                titulo: $titulo,
                modo: $especificacao->modo,
                destino: $especificacao->destino,
                configuracao: $configuracao,
                duracaoOriginalSegundos: $sessao->duracaoSegundos ?? $projeto->duracaoOriginalSegundos(),
                duracaoFinalSegundos: $duracaoFinal,
                largura: $sessao->largura ?? $projeto->largura(),
                altura: $sessao->altura ?? $projeto->altura(),
                temAudio: $sessao->temAudio,
                tamanhoOrigemBytes: $sessao->tamanhoBytes > 0 ? $sessao->tamanhoBytes : $projeto->tamanhoOrigemBytes(),
                totalTrechos: count($especificacao->trechos),
            );
        }

        if (null === $sessao->mediaItemOrigemUuid && !$projeto->isPossuiOrigemLocal()) {
            $arquivoOrigem = $this->armazemProjetos->garantirOrigemProjeto(
                (int) $usuario->getId(),
                $projeto->uuidTexto(),
                $caminhoOrigem,
                $sessao->nome,
            );
            $projeto->definirArquivoOrigem($arquivoOrigem);
        }

        $this->projetoRepository->salvar($projeto);

        return $projeto;
    }

    /**
     * @return array{indice: int, nomeArquivo: string, arquivoRelativo: string, caminhoFisico: string, tamanhoBytes: int, duracaoSegundos: float, mediaItemUuid: ?string}
     */
    private function renderizarVideoUnido(
        SessaoEditorVideo $sessao,
        Usuario $usuario,
        ProjetoEditorVideo $projeto,
        ExportarEdicaoVideoDTO $especificacao,
        string $caminhoOrigem,
    ): array {
        $dataCaptura = $this->resolverDataCaptura($caminhoOrigem, $sessao, $especificacao->dataCaptura);
        $nomeLimpo = RegrasEditorVideo::sanitizarNomeBase($especificacao->nomeBase);
        $nomeArquivoFinal = sprintf('%s_%s_%s.%s', $nomeLimpo, date(self::FORMATO_DATA_SUFIXO), bin2hex(random_bytes(3)), self::EXTENSAO_SAIDA);
        $caminhoTemp = $this->armazem->criarCaminhoSaidaTemporaria($sessao, $nomeArquivoFinal);

        $sessao->atualizarProgresso(1, 'Renderizando vídeo editado', 1);
        $this->armazem->salvar($sessao);

        $this->renderizador->renderizarUnido(
            $caminhoOrigem,
            $caminhoTemp,
            $especificacao->trechos,
            $especificacao->ajustes,
            $sessao->temAudio,
            $dataCaptura,
            function (int $progresso) use ($sessao): void {
                $sessao->atualizarProgresso(min(94, $progresso), 'Renderizando vídeo editado', 1);
                $this->armazem->salvar($sessao);
            },
        );

        $etapaFinal = $especificacao->destino->isSalvarBiblioteca()
            ? 'Salvando projeto e enviando para a biblioteca'
            : 'Salvando vídeo editado para download';
        $sessao->atualizarProgresso(96, $etapaFinal, 1);
        $this->armazem->salvar($sessao);

        return $this->finalizarArquivoRenderizado(
            sessao: $sessao,
            usuario: $usuario,
            projeto: $projeto,
            especificacao: $especificacao,
            indice: 0,
            caminhoTemporario: $caminhoTemp,
            nomeArquivoInterno: $nomeArquivoFinal,
            nomeDownload: $nomeLimpo.'.'.self::EXTENSAO_SAIDA,
            duracaoSegundos: $this->calcularDuracaoFinal($especificacao),
            dataCaptura: $dataCaptura,
        );
    }

    /**
     * @return list<array{indice: int, nomeArquivo: string, arquivoRelativo: string, caminhoFisico: string, tamanhoBytes: int, duracaoSegundos: float, mediaItemUuid: ?string}>
     */
    private function renderizarClipesSeparados(
        SessaoEditorVideo $sessao,
        Usuario $usuario,
        ProjetoEditorVideo $projeto,
        ExportarEdicaoVideoDTO $especificacao,
        string $caminhoOrigem,
    ): array {
        $dataBase = $this->resolverDataCaptura($caminhoOrigem, $sessao, $especificacao->dataCaptura);
        $total = count($especificacao->trechos);
        $nomeBase = RegrasEditorVideo::sanitizarNomeBase($especificacao->nomeBase);
        $saidas = [];

        foreach ($especificacao->trechos as $indice => $trecho) {
            $numeroClipe = $indice + 1;
            $dataClipe = $this->resolverDataDoClipe($caminhoOrigem, $sessao, $trecho, $dataBase, $indice, $especificacao->intervaloMinutosClipes);
            $nomeClipe = $this->montarNomeClipe($nomeBase, $trecho, $numeroClipe);
            $nomeArquivoFinal = sprintf('%s_%s_%s.%s', $nomeClipe, date(self::FORMATO_DATA_SUFIXO), bin2hex(random_bytes(3)), self::EXTENSAO_SAIDA);
            $caminhoTemp = $this->armazem->criarCaminhoSaidaTemporaria($sessao, $nomeArquivoFinal);

            $etapa = sprintf('Renderizando clipe %d de %d', $numeroClipe, $total);
            $this->renderizador->renderizarTrecho(
                $caminhoOrigem,
                $caminhoTemp,
                $trecho,
                $especificacao->ajustes,
                $sessao->temAudio,
                $dataClipe,
                function (int $progressoClipe) use ($sessao, $indice, $total, $numeroClipe, $etapa): void {
                    $progressoGlobal = (int) round((($indice + ($progressoClipe / 100.0)) / $total) * 94.0);
                    $sessao->atualizarProgresso(max(1, min(94, $progressoGlobal)), $etapa, $numeroClipe);
                    $this->armazem->salvar($sessao);
                },
            );

            $duracaoClipe = round($trecho->duracaoSegundos() / max(0.25, $especificacao->ajustes->velocidade), 2);

            $saidas[] = $this->finalizarArquivoRenderizado(
                sessao: $sessao,
                usuario: $usuario,
                projeto: $projeto,
                especificacao: $especificacao,
                indice: $indice,
                caminhoTemporario: $caminhoTemp,
                nomeArquivoInterno: $nomeArquivoFinal,
                nomeDownload: $nomeClipe.'.'.self::EXTENSAO_SAIDA,
                duracaoSegundos: $duracaoClipe,
                dataCaptura: $dataClipe,
            );
        }

        return $saidas;
    }

    /**
     * @return array{indice: int, nomeArquivo: string, arquivoRelativo: string, caminhoFisico: string, tamanhoBytes: int, duracaoSegundos: float, mediaItemUuid: ?string}
     */
    private function finalizarArquivoRenderizado(
        SessaoEditorVideo $sessao,
        Usuario $usuario,
        ProjetoEditorVideo $projeto,
        ExportarEdicaoVideoDTO $especificacao,
        int $indice,
        string $caminhoTemporario,
        string $nomeArquivoInterno,
        string $nomeDownload,
        float $duracaoSegundos,
        DateTimeImmutable $dataCaptura,
    ): array {
        $usuarioId = (int) $usuario->getId();
        $projetoUuid = $projeto->uuidTexto();
        $arquivoRelativo = $this->armazemProjetos->armazenarSaidaProjeto($usuarioId, $projetoUuid, $caminhoTemporario, $nomeArquivoInterno);
        $caminhoFisico = $this->armazemProjetos->caminhoFisico($usuarioId, $projetoUuid, $arquivoRelativo);

        $dataFormatada = $dataCaptura->format(self::FORMATO_DATA_COMPLETA);
        $this->aplicarMetadataArquivo->aplicarEmArquivo($caminhoFisico, $dataFormatada);
        clearstatcache(true, $caminhoFisico);
        $tamanhoBytes = is_file($caminhoFisico) ? (int) filesize($caminhoFisico) : 0;

        $mediaItemUuid = null;
        if ($especificacao->destino->isSalvarBiblioteca()) {
            $caminhoIngestao = $this->armazemProjetos->copiarParaAguardandoCategoria($caminhoFisico, $nomeArquivoInterno);
            $metadata = $this->detectorData->detectar($caminhoIngestao, $nomeDownload, null, $dataFormatada);
            if (null !== $sessao->mediaItemOrigemUuid) {
                $metadata[MetadataKeys::EDITADO_DE_UUID] = $sessao->mediaItemOrigemUuid;
            }

            $resultado = $this->uploadManualService->processarArquivo(new ArquivoUploadManualDTO(
                caminhoArquivo: $caminhoIngestao,
                nomeOriginal: $nomeDownload,
                categoriaId: $especificacao->categoriaId,
                metadata: $metadata,
            ), $usuario);

            $uuid = $resultado->mediaItem()->uuid()?->toString();
            if (null === $uuid || '' === $uuid) {
                throw EditorVideoException::falhaAoSalvarArquivo();
            }
            $mediaItemUuid = $uuid;
        }

        return [
            'indice' => $indice,
            'nomeArquivo' => $nomeDownload,
            'arquivoRelativo' => $arquivoRelativo,
            'caminhoFisico' => $caminhoFisico,
            'tamanhoBytes' => $tamanhoBytes,
            'duracaoSegundos' => $duracaoSegundos,
            'mediaItemUuid' => $mediaItemUuid,
        ];
    }

    private function calcularDuracaoFinal(ExportarEdicaoVideoDTO $especificacao): float
    {
        $total = 0.0;
        foreach ($especificacao->trechos as $trecho) {
            $total += $trecho->duracaoSegundos();
        }

        return round($total / max(0.25, $especificacao->ajustes->velocidade), 2);
    }

    private function resolverDataCaptura(string $caminhoOrigem, SessaoEditorVideo $sessao, ?string $dataEscolhida): DateTimeImmutable
    {
        $detectada = $this->detectorData->detectar($caminhoOrigem, $sessao->nome, $sessao->modificadoEmMs, $dataEscolhida);
        $dataIso = $detectada[MetadataKeys::DATA_CRIACAO_ARQUIVO] ?? null;

        return null !== $dataIso
            ? (new DateTimeImmutable($dataIso))->setTimezone(new DateTimeZone(self::FUSO_HORARIO))
            : new DateTimeImmutable('now', new DateTimeZone(self::FUSO_HORARIO));
    }

    private function resolverDataDoClipe(
        string $caminhoOrigem,
        SessaoEditorVideo $sessao,
        TrechoEdicaoVideoDTO $trecho,
        DateTimeImmutable $dataBase,
        int $indice,
        int $intervaloMinutos,
    ): DateTimeImmutable {
        if (null !== $trecho->dataCaptura && '' !== trim($trecho->dataCaptura)) {
            return $this->resolverDataCaptura($caminhoOrigem, $sessao, $trecho->dataCaptura);
        }

        if ($indice <= 0 || $intervaloMinutos <= 0) {
            return $dataBase;
        }

        return $dataBase->add(new DateInterval(sprintf('PT%dM', $indice * $intervaloMinutos)));
    }

    private function montarNomeClipe(string $nomeBase, TrechoEdicaoVideoDTO $trecho, int $numeroClipe): string
    {
        if (null !== $trecho->nomeArquivo && '' !== trim($trecho->nomeArquivo)) {
            return RegrasEditorVideo::sanitizarNomeBase($trecho->nomeArquivo);
        }

        return sprintf('%s_clipe_%02d', $nomeBase, $numeroClipe);
    }
}
