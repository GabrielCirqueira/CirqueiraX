<?php

declare(strict_types=1);

namespace App\Enum;

enum StatusTarefaConversaoVideo: string
{
    case Recebendo = 'recebendo';
    case Pronta = 'pronta';
    case NaFila = 'na_fila';
    case Processando = 'processando';
    case Concluida = 'concluida';
    case Erro = 'erro';

    public function isRecebendo(): bool
    {
        return self::Recebendo === $this;
    }

    public function isProcessando(): bool
    {
        return self::Processando === $this;
    }

    public function isConcluida(): bool
    {
        return self::Concluida === $this;
    }

    public function isEmAndamento(): bool
    {
        return self::NaFila === $this || self::Processando === $this;
    }

    public function podeIniciarConversao(): bool
    {
        return self::Pronta === $this || self::Concluida === $this || self::Erro === $this;
    }
}
