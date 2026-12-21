<?php

declare(strict_types=1);

namespace App\DataObject\LetraPainel;

final readonly class VarianteBuscaLetraDTO
{
    public function __construct(
        public string $titulo,
        public string $artista,
    ) {
    }
}
