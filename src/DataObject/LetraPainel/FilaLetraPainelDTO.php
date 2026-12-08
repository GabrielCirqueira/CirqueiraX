<?php

declare(strict_types=1);

namespace App\DataObject\LetraPainel;

use App\DataObject\Spotify\FaixaFilaSpotifyDTO;

final readonly class FilaLetraPainelDTO
{
    /**
     * @param list<FaixaFilaSpotifyDTO> $itens
     */
    public function __construct(
        public ?string $aviso,
        public ?string $codigoAtual = null,
        public array $itens = [],
    ) {
    }
}
