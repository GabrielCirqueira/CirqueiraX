<?php

declare(strict_types=1);

namespace App\DataObject\LetraPainel;

use App\Enum\VersaoAlteradaMusica;

final readonly class TituloVideoInterpretadoDTO
{
    /**
     * @param list<VarianteBuscaLetraDTO> $variantes
     */
    public function __construct(
        public array $variantes,
        public ?VersaoAlteradaMusica $versao,
        public bool $artistaNoTitulo,
    ) {
    }
}
