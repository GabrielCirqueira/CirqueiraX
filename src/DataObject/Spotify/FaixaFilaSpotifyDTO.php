<?php

declare(strict_types=1);

namespace App\DataObject\Spotify;

final readonly class FaixaFilaSpotifyDTO
{
    public function __construct(
        public string $codigo,
        public string $nome,
        public string $artista,
        public ?string $capaUrl,
    ) {
    }
}
