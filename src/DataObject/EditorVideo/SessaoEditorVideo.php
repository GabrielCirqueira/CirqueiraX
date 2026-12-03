<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

use App\Domain\EditorVideo\RegrasEditorVideo;
use App\Enum\StatusEdicaoVideo;

final class SessaoEditorVideo
{
    /**
     * @param list<int>                  $partesRecebidas
     * @param list<string>               $midiasGeradasUuids
     * @param list<array<string, mixed>> $arquivosGerados
     */
    public function __construct(
        public readonly string $id,
        public readonly int $usuarioId,
        public readonly string $nome,
        public readonly int $tamanhoBytes,
        public readonly string $tipoMime,
        public readonly int $criadaEm,
        public readonly ?string $mediaItemOrigemUuid = null,
        public readonly ?string $caminhoOrigemExterno = null,
        public readonly ?int $modificadoEmMs = null,
        public StatusEdicaoVideo $status = StatusEdicaoVideo::Recebendo,
        public array $partesRecebidas = [],
        public ?float $duracaoSegundos = null,
        public ?int $largura = null,
        public ?int $altura = null,
        public bool $temAudio = true,
        public ?string $codecVideo = null,
        public int $progresso = 0,
        public ?string $etapa = null,
        public int $clipeAtual = 0,
        public int $totalClipes = 0,
        public ?ExportarEdicaoVideoDTO $especificacaoExportacao = null,
        public array $midiasGeradasUuids = [],
        public ?string $projetoUuid = null,
        public array $arquivosGerados = [],
        public ?string $erro = null,
        public bool $origemHdr = false,
    ) {
    }

    public function totalPartes(): int
    {
        return RegrasEditorVideo::totalDePartes($this->tamanhoBytes);
    }

    public function registrarParte(int $indice): void
    {
        if (!in_array($indice, $this->partesRecebidas, true)) {
            $this->partesRecebidas[] = $indice;
            sort($this->partesRecebidas);
        }
    }

    public function isTodasPartesRecebidas(): bool
    {
        return count($this->partesRecebidas) === $this->totalPartes();
    }

    public function isOrigemExterna(): bool
    {
        return null !== $this->caminhoOrigemExterno && '' !== trim($this->caminhoOrigemExterno);
    }

    public function registrarInspecao(MetadataVideoInspecionadoDTO $metadata): void
    {
        $this->duracaoSegundos = $metadata->duracaoSegundos;
        $this->largura = $metadata->largura;
        $this->altura = $metadata->altura;
        $this->temAudio = $metadata->temAudio;
        $this->codecVideo = $metadata->codecVideo;
        $this->origemHdr = $metadata->hdr;
        $this->status = StatusEdicaoVideo::Pronto;
        $this->progresso = 0;
        $this->etapa = null;
        $this->erro = null;
    }

    public function agendarExportacao(ExportarEdicaoVideoDTO $especificacao): void
    {
        $this->especificacaoExportacao = $especificacao;
        $this->status = StatusEdicaoVideo::NaFila;
        $this->progresso = 0;
        $this->etapa = 'Na fila para renderização';
        $this->clipeAtual = 0;
        $this->totalClipes = $especificacao->modo->isUnir() ? 1 : count($especificacao->trechos);
        $this->midiasGeradasUuids = [];
        $this->arquivosGerados = [];
        if (null !== $especificacao->projetoUuid) {
            $this->projetoUuid = $especificacao->projetoUuid;
        }
        $this->erro = null;
    }

    public function atualizarProgresso(int $progresso, string $etapa, int $clipeAtual = 1): void
    {
        $this->status = StatusEdicaoVideo::Renderizando;
        $this->progresso = max(0, min(100, $progresso));
        $this->etapa = $etapa;
        $this->clipeAtual = $clipeAtual;
    }

    /**
     * @param list<string>               $midiasUuids
     * @param list<array<string, mixed>> $arquivosGerados
     */
    public function concluirExportacao(array $midiasUuids, ?string $projetoUuid = null, array $arquivosGerados = []): void
    {
        $this->status = StatusEdicaoVideo::Concluido;
        $this->progresso = 100;
        $this->etapa = 'Concluído';
        $this->midiasGeradasUuids = $midiasUuids;
        $this->projetoUuid = $projetoUuid ?? $this->projetoUuid;
        $this->arquivosGerados = $arquivosGerados;
        $this->erro = null;
    }

    public function vincularProjeto(string $projetoUuid): void
    {
        $this->projetoUuid = $projetoUuid;
    }

    public function registrarErro(string $mensagem): void
    {
        $this->status = StatusEdicaoVideo::Erro;
        $this->erro = $mensagem;
        $this->etapa = 'Falha na renderização';
    }

    /**
     * @return array<string, mixed>
     */
    public function paraArray(): array
    {
        return [
            'id' => $this->id,
            'usuarioId' => $this->usuarioId,
            'nome' => $this->nome,
            'tamanhoBytes' => $this->tamanhoBytes,
            'tipoMime' => $this->tipoMime,
            'criadaEm' => $this->criadaEm,
            'mediaItemOrigemUuid' => $this->mediaItemOrigemUuid,
            'caminhoOrigemExterno' => $this->caminhoOrigemExterno,
            'modificadoEmMs' => $this->modificadoEmMs,
            'status' => $this->status->value,
            'partesRecebidas' => $this->partesRecebidas,
            'duracaoSegundos' => $this->duracaoSegundos,
            'largura' => $this->largura,
            'altura' => $this->altura,
            'temAudio' => $this->temAudio,
            'codecVideo' => $this->codecVideo,
            'progresso' => $this->progresso,
            'etapa' => $this->etapa,
            'clipeAtual' => $this->clipeAtual,
            'totalClipes' => $this->totalClipes,
            'especificacaoExportacao' => $this->especificacaoExportacao?->paraArray(),
            'midiasGeradasUuids' => $this->midiasGeradasUuids,
            'projetoUuid' => $this->projetoUuid,
            'arquivosGerados' => $this->arquivosGerados,
            'erro' => $this->erro,
            'origemHdr' => $this->origemHdr,
        ];
    }

    /**
     * @param array<string, mixed> $dados
     */
    public static function deArray(array $dados): self
    {
        $partes = is_array($dados['partesRecebidas'] ?? null) ? array_values(array_map('intval', $dados['partesRecebidas'])) : [];
        $midias = is_array($dados['midiasGeradasUuids'] ?? null) ? array_values(array_map('strval', $dados['midiasGeradasUuids'])) : [];
        $arquivos = is_array($dados['arquivosGerados'] ?? null) ? array_values(array_filter($dados['arquivosGerados'], 'is_array')) : [];
        $especificacao = is_array($dados['especificacaoExportacao'] ?? null) ? ExportarEdicaoVideoDTO::deArray($dados['especificacaoExportacao']) : null;

        return new self(
            id: (string) $dados['id'],
            usuarioId: (int) $dados['usuarioId'],
            nome: (string) $dados['nome'],
            tamanhoBytes: (int) $dados['tamanhoBytes'],
            tipoMime: (string) $dados['tipoMime'],
            criadaEm: (int) $dados['criadaEm'],
            mediaItemOrigemUuid: is_string($dados['mediaItemOrigemUuid'] ?? null) ? $dados['mediaItemOrigemUuid'] : null,
            caminhoOrigemExterno: is_string($dados['caminhoOrigemExterno'] ?? null) ? $dados['caminhoOrigemExterno'] : null,
            modificadoEmMs: isset($dados['modificadoEmMs']) && is_numeric($dados['modificadoEmMs']) ? (int) $dados['modificadoEmMs'] : null,
            status: StatusEdicaoVideo::from((string) ($dados['status'] ?? StatusEdicaoVideo::Recebendo->value)),
            partesRecebidas: $partes,
            duracaoSegundos: isset($dados['duracaoSegundos']) && is_numeric($dados['duracaoSegundos']) ? (float) $dados['duracaoSegundos'] : null,
            largura: isset($dados['largura']) && is_numeric($dados['largura']) ? (int) $dados['largura'] : null,
            altura: isset($dados['altura']) && is_numeric($dados['altura']) ? (int) $dados['altura'] : null,
            temAudio: (bool) ($dados['temAudio'] ?? true),
            codecVideo: is_string($dados['codecVideo'] ?? null) ? $dados['codecVideo'] : null,
            progresso: (int) ($dados['progresso'] ?? 0),
            etapa: is_string($dados['etapa'] ?? null) ? $dados['etapa'] : null,
            clipeAtual: (int) ($dados['clipeAtual'] ?? 0),
            totalClipes: (int) ($dados['totalClipes'] ?? 0),
            especificacaoExportacao: $especificacao,
            midiasGeradasUuids: $midias,
            projetoUuid: is_string($dados['projetoUuid'] ?? null) ? $dados['projetoUuid'] : null,
            arquivosGerados: $arquivos,
            erro: is_string($dados['erro'] ?? null) ? $dados['erro'] : null,
            origemHdr: (bool) ($dados['origemHdr'] ?? false),
        );
    }
}
