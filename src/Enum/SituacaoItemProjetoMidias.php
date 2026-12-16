<?php

declare(strict_types=1);

namespace App\Enum;

enum SituacaoItemProjetoMidias: string
{
    case Recebendo = 'recebendo';
    case Pronto = 'pronto';

    public function isPronto(): bool
    {
        return self::Pronto === $this;
    }

    public function isRecebendo(): bool
    {
        return self::Recebendo === $this;
    }
}
