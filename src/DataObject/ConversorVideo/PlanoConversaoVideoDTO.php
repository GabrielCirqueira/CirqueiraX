<?php

declare(strict_types=1);

namespace App\DataObject\ConversorVideo;

final readonly class PlanoConversaoVideoDTO
{
    /**
     * @param list<PassoConversaoVideoDTO> $passos
     * @param list<string>                 $prefixosTemporarios
     */
    public function __construct(
        public array $passos,
        public array $prefixosTemporarios = [],
        public ?string $observacao = null,
    ) {
    }
}
