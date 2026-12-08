<?php

declare(strict_types=1);

namespace App\DataObject\Spotify;

final readonly class FilaSpotifyDTO
{
    /**
     * @param list<FaixaFilaSpotifyDTO> $itens
     */
    public function __construct(
        public ?string $codigoAtual,
        public array $itens,
    ) {
    }
}
