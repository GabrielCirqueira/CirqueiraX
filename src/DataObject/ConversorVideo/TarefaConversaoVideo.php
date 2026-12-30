<?php

declare(strict_types=1);

namespace App\DataObject\ConversorVideo;

use App\Domain\ConversorVideo\RegrasConversaoVideo;
use App\Enum\StatusTarefaConversaoVideo;

final class TarefaConversaoVideo
{
    private const string ETAPA_NA_FILA = 'Na fila para converter';
    private const string ETAPA_CONCLUIDA = 'Concluído';
    private const string ETAPA_FALHA = 'Falha na conversão';

    /**
     * @param list<int> $partesRecebidas
     */
    public function __construct(
        public readonly string $id,
        public readonly int $usuarioId,
        public readonly string $nome,
        public readonly int $tamanhoBytes,
        public readonly string $tipoMime,
        public readonly int $criadaEm,
        public readonly ?int $modificadoEmMs = null,
        public StatusTarefaConversaoVideo $status = StatusTarefaConversaoVideo::Recebendo,
        public array $partesRecebidas = [],
        public ?MetadataVideoOrigemDTO $origem = null,
        public ?IniciarConversaoVideoDTO $especificacao = null,
        public int $progresso = 0,
        public ?string $etapa = null,
        public ?string $erro = null,
        public ?string $observacao = null,
        public ?string $nomeSaida = null,
        public ?int $tamanhoSaidaBytes = null,
        public int $atualizadaEm = 0,
    ) {
    }

    public function totalPartes(): int
    {
        return RegrasConversaoVideo::totalDePartes($this->tamanhoBytes);
    }

    public function registrarParte(int $indice): void
    {
        if (in_array($indice, $this->partesRecebidas, true)) {
            return;
        }

        $this->partesRecebidas[] = $indice;
        sort($this->partesRecebidas);
    }

    public function isTodasPartesRecebidas(): bool
    {
        return count($this->partesRecebidas) === $this->totalPartes();
    }

    public function registrarInspecao(MetadataVideoOrigemDTO $origem): void
    {
        $this->origem = $origem;
        $this->status = StatusTarefaConversaoVideo::Pronta;
        $this->progresso = 0;
        $this->etapa = null;
        $this->erro = null;
    }

    public function agendar(IniciarConversaoVideoDTO $especificacao): void
    {
        $this->especificacao = $especificacao;
        $this->status = StatusTarefaConversaoVideo::NaFila;
        $this->progresso = 0;
        $this->etapa = self::ETAPA_NA_FILA;
        $this->erro = null;
        $this->observacao = null;
        $this->nomeSaida = null;
        $this->tamanhoSaidaBytes = null;
    }

    public function atualizarProgresso(int $progresso, string $etapa): void
    {
        $this->status = StatusTarefaConversaoVideo::Processando;
        $this->progresso = max(0, min(100, $progresso));
        $this->etapa = $etapa;
    }

    public function concluir(string $nomeSaida, int $tamanhoSaidaBytes, ?string $observacao): void
    {
        $this->status = StatusTarefaConversaoVideo::Concluida;
        $this->progresso = 100;
        $this->etapa = self::ETAPA_CONCLUIDA;
        $this->nomeSaida = $nomeSaida;
        $this->tamanhoSaidaBytes = $tamanhoSaidaBytes;
        $this->observacao = $observacao;
        $this->erro = null;
    }

    public function registrarErro(string $mensagem): void
    {
        $this->status = StatusTarefaConversaoVideo::Erro;
        $this->erro = $mensagem;
        $this->etapa = self::ETAPA_FALHA;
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
            'modificadoEmMs' => $this->modificadoEmMs,
            'status' => $this->status->value,
            'partesRecebidas' => $this->partesRecebidas,
            'origem' => $this->origem?->paraArray(),
            'especificacao' => $this->especificacao?->paraArray(),
            'progresso' => $this->progresso,
            'etapa' => $this->etapa,
            'erro' => $this->erro,
            'observacao' => $this->observacao,
            'nomeSaida' => $this->nomeSaida,
            'tamanhoSaidaBytes' => $this->tamanhoSaidaBytes,
            'atualizadaEm' => $this->atualizadaEm,
        ];
    }

    /**
     * @param array<string, mixed> $dados
     */
    public static function deArray(array $dados): self
    {
        $origem = $dados['origem'] ?? null;
        $especificacao = $dados['especificacao'] ?? null;

        return new self(
            id: (string) $dados['id'],
            usuarioId: (int) $dados['usuarioId'],
            nome: (string) $dados['nome'],
            tamanhoBytes: (int) $dados['tamanhoBytes'],
            tipoMime: (string) $dados['tipoMime'],
            criadaEm: (int) $dados['criadaEm'],
            modificadoEmMs: isset($dados['modificadoEmMs']) ? (int) $dados['modificadoEmMs'] : null,
            status: StatusTarefaConversaoVideo::from((string) $dados['status']),
            partesRecebidas: array_map('intval', (array) ($dados['partesRecebidas'] ?? [])),
            origem: is_array($origem) ? MetadataVideoOrigemDTO::deArray($origem) : null,
            especificacao: is_array($especificacao) ? IniciarConversaoVideoDTO::deArray($especificacao) : null,
            progresso: (int) ($dados['progresso'] ?? 0),
            etapa: isset($dados['etapa']) ? (string) $dados['etapa'] : null,
            erro: isset($dados['erro']) ? (string) $dados['erro'] : null,
            observacao: isset($dados['observacao']) ? (string) $dados['observacao'] : null,
            nomeSaida: isset($dados['nomeSaida']) ? (string) $dados['nomeSaida'] : null,
            tamanhoSaidaBytes: isset($dados['tamanhoSaidaBytes']) ? (int) $dados['tamanhoSaidaBytes'] : null,
            atualizadaEm: (int) ($dados['atualizadaEm'] ?? 0),
        );
    }
}
