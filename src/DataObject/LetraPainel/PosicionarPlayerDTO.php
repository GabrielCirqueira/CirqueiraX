<?php

declare(strict_types=1);

namespace App\DataObject\LetraPainel;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class PosicionarPlayerDTO
{
    private const int POSICAO_MAXIMA_MS = 86_400_000;

    public function __construct(
        #[Assert\Range(min: 0, max: self::POSICAO_MAXIMA_MS)]
        public int $posicaoMs,
    ) {
    }
}
