<?php

declare(strict_types=1);

namespace App\Enum;

enum VersaoAlteradaMusica: string
{
    case MaisLenta = 'mais_lenta';
    case MaisRapida = 'mais_rapida';

    public function razaoMinima(): float
    {
        return match ($this) {
            self::MaisLenta => 0.5,
            self::MaisRapida => 1.01,
        };
    }

    public function razaoMaxima(): float
    {
        return match ($this) {
            self::MaisLenta => 0.99,
            self::MaisRapida => 2.0,
        };
    }

    public function razaoTipica(): float
    {
        return match ($this) {
            self::MaisLenta => 0.85,
            self::MaisRapida => 1.25,
        };
    }
}
