<?php

declare(strict_types=1);

namespace App\Serializer;

use App\DataObject\ConversorVideo\TarefaConversaoVideo;
use App\Domain\ConversorVideo\RegrasConversaoVideo;

final class TarefaConversaoVideoSerializer
{
    /**
     * @return array<string, mixed>
     */
    public function normalizar(TarefaConversaoVideo $tarefa): array
    {
        return [
            'id' => $tarefa->id,
            'nome' => $tarefa->nome,
            'status' => $tarefa->status->value,
            'tamanhoBytes' => $tarefa->tamanhoBytes,
            'tamanhoParteBytes' => RegrasConversaoVideo::TAMANHO_PARTE_BYTES,
            'totalPartes' => $tarefa->totalPartes(),
            'partesRecebidas' => $tarefa->partesRecebidas,
            'origem' => $tarefa->origem?->paraArray(),
            'especificacao' => $tarefa->especificacao?->paraArray(),
            'progresso' => $tarefa->progresso,
            'etapa' => $tarefa->etapa,
            'erro' => $tarefa->erro,
            'observacao' => $tarefa->observacao,
            'nomeSaida' => $tarefa->nomeSaida,
            'tamanhoSaidaBytes' => $tarefa->tamanhoSaidaBytes,
            'criadaEm' => $tarefa->criadaEm,
            'expiraEm' => $tarefa->atualizadaEm + RegrasConversaoVideo::VALIDADE_SEGUNDOS,
        ];
    }
}
