<?php

declare(strict_types=1);

namespace App\Enum;

enum StatusPreviaCorVideo: string
{
    case Gerando = 'gerando';
    case Pronta = 'pronta';
    case Erro = 'erro';

    public function isPronta(): bool
    {
        return self::Pronta === $this;
    }
}
