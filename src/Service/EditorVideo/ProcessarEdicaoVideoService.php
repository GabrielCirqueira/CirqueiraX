<?php

declare(strict_types=1);

namespace App\Service\EditorVideo;

use App\DataObject\ArquivoUploadManualDTO;
use App\DataObject\EditorVideo\ExportarEdicaoVideoDTO;
use App\DataObject\EditorVideo\SessaoEditorVideo;
use App\DataObject\EditorVideo\TrechoEdicaoVideoDTO;
use App\Domain\EditorVideo\RegrasEditorVideo;
use App\Entity\Usuario;
use App\Exception\EditorVideo\EditorVideoException;
use App\Interface\ArmazemEditorVideoInterface;
use App\Interface\RenderizadorVideoInterface;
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
        private RenderizadorVideoInterface $renderizador,
        private UsuarioRepository $usuarioRepository,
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
            $midiasUuids = $this->renderizarEIngerir($sessao, $usuario, $sessao->especificacaoExportacao);
            $sessao->concluirExportacao($midiasUuids);
            $this->armazem->removerArquivoBrutoTemporario($sessao);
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
     * @return list<string>
     */
    private function renderizarEIngerir(SessaoEditorVideo $sessao, Usuario $usuario, ExportarEdicaoVideoDTO $especificacao): array
    {
        $caminhoOrigem = $this->armazem->caminhoArquivoOrigem($sessao);
        if ($especificacao->modo->isUnir()) {
            return [$this->renderizarVideoUnido($sessao, $usuario, $especificacao, $caminhoOrigem)];
        }

        return $this->renderizarClipesSeparados($sessao, $usuario, $especificacao, $caminhoOrigem);
    }

    private function renderizarVideoUnido(
        SessaoEditorVideo $sessao,
        Usuario $usuario,
        ExportarEdicaoVideoDTO $especificacao,
        string $caminhoOrigem,
    ): string {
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
                $sessao->atualizarProgresso(min(95, $progresso), 'Renderizando vídeo editado', 1);
                $this->armazem->salvar($sessao);
            },
        );

        $sessao->atualizarProgresso(97, 'Salvando na biblioteca e aplicando data', 1);
        $this->armazem->salvar($sessao);

        return $this->ingerirVideoRenderizado(
            $sessao,
            $usuario,
            $caminhoTemp,
            $nomeArquivoFinal,
            $nomeLimpo.'.'.self::EXTENSAO_SAIDA,
            $especificacao->categoriaId,
            $dataCaptura,
        );
    }

    /**
     * @return list<string>
     */
    private function renderizarClipesSeparados(
        SessaoEditorVideo $sessao,
        Usuario $usuario,
        ExportarEdicaoVideoDTO $especificacao,
        string $caminhoOrigem,
    ): array {
        $dataBase = $this->resolverDataCaptura($caminhoOrigem, $sessao, $especificacao->dataCaptura);
        $total = count($especificacao->trechos);
        $nomeBase = RegrasEditorVideo::sanitizarNomeBase($especificacao->nomeBase);
        $midiasUuids = [];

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
                    $progressoGlobal = (int) round((($indice + ($progressoClipe / 100.0)) / $total) * 95.0);
                    $sessao->atualizarProgresso(max(1, min(95, $progressoGlobal)), $etapa, $numeroClipe);
                    $this->armazem->salvar($sessao);
                },
            );

            $midiasUuids[] = $this->ingerirVideoRenderizado(
                $sessao,
                $usuario,
                $caminhoTemp,
                $nomeArquivoFinal,
                $nomeClipe.'.'.self::EXTENSAO_SAIDA,
                $especificacao->categoriaId,
                $dataClipe,
            );
        }

        return $midiasUuids;
    }

    private function ingerirVideoRenderizado(
        SessaoEditorVideo $sessao,
        Usuario $usuario,
        string $caminhoTemporario,
        string $nomeArquivoFinal,
        string $nomeOriginal,
        ?string $categoriaId,
        DateTimeImmutable $dataCaptura,
    ): string {
        $caminhoDestino = $this->armazem->moverParaAguardandoCategoria($caminhoTemporario, $nomeArquivoFinal);
        $dataFormatada = $dataCaptura->format(self::FORMATO_DATA_COMPLETA);
        $this->aplicarMetadataArquivo->aplicarEmArquivo($caminhoDestino, $dataFormatada);

        $metadata = $this->detectorData->detectar($caminhoDestino, $nomeOriginal, null, $dataFormatada);
        if (null !== $sessao->mediaItemOrigemUuid) {
            $metadata[MetadataKeys::EDITADO_DE_UUID] = $sessao->mediaItemOrigemUuid;
        }

        $resultado = $this->uploadManualService->processarArquivo(new ArquivoUploadManualDTO(
            caminhoArquivo: $caminhoDestino,
            nomeOriginal: $nomeOriginal,
            categoriaId: $categoriaId,
            metadata: $metadata,
        ), $usuario);

        $uuid = $resultado->mediaItem()->uuid()?->toString();
        if (null === $uuid || '' === $uuid) {
            throw EditorVideoException::falhaAoSalvarArquivo();
        }

        return $uuid;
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
