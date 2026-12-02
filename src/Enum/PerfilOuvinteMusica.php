<?php

declare(strict_types=1);

namespace App\Enum;

enum PerfilOuvinteMusica: string
{
    case Fiel = 'fiel';
    case Explorador = 'explorador';
    case Repetidor = 'repetidor';
    case Coruja = 'coruja';
    case Maratonista = 'maratonista';
    case Garimpeiro = 'garimpeiro';
    case Ecletico = 'ecletico';
}
