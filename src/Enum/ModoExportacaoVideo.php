<?php

declare(strict_types=1);

namespace App\Enum;

enum ModoExportacaoVideo: string
{
    case Unir = 'unir';
    case Separar = 'separar';

    public function isUnir(): bool
    {
        return self::Unir === $this;
    }
}
