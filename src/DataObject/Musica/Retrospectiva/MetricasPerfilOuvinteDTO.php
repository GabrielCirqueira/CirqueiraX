<?php

declare(strict_types=1);

namespace App\DataObject\Musica\Retrospectiva;

final readonly class MetricasPerfilOuvinteDTO
{
    public function __construct(
        public float $percentualTopArtistas,
        public float $percentualArtistasNovos,
        public float $percentualFaixasRepetidas,
        public float $percentualMadrugada,
        public float $duracaoMediaSessaoMinutos,
        public ?float $percentualPuladas,
    ) {
    }
}
