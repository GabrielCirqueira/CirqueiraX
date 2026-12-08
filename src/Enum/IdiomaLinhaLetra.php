<?php

declare(strict_types=1);

namespace App\Enum;

enum IdiomaLinhaLetra: string
{
    case Ingles = 'en';
    case Portugues = 'pt';
    case Outro = 'outro';
}
