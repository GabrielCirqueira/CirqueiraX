<?php

declare(strict_types=1);

namespace App\DataObject\LetraPainel;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class SalvarPreferenciasLetraPainelDTO
{
    private const int MAXIMO_CHAVES = 30;

    /**
     * @param array<string, mixed> $preferencias
     */
    public function __construct(
        #[Assert\Count(min: 1, max: self::MAXIMO_CHAVES)]
        public array $preferencias = [],
    ) {
    }
}
