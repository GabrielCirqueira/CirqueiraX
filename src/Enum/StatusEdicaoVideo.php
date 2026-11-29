<?php

declare(strict_types=1);

namespace App\Enum;

enum StatusEdicaoVideo: string
{
    case Recebendo = 'recebendo';
    case Pronto = 'pronto';
    case NaFila = 'na_fila';
    case Renderizando = 'renderizando';
    case Concluido = 'concluido';
    case Erro = 'erro';

    public function isRecebendo(): bool
    {
        return self::Recebendo === $this;
    }

    public function isEditavel(): bool
    {
        return self::Pronto === $this || self::Concluido === $this || self::Erro === $this;
    }

    public function isEmAndamento(): bool
    {
        return self::NaFila === $this || self::Renderizando === $this;
    }

    public function isFinal(): bool
    {
        return self::Concluido === $this || self::Erro === $this;
    }
}
