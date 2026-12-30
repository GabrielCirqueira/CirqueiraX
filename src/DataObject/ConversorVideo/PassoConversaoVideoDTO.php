<?php

declare(strict_types=1);

namespace App\DataObject\ConversorVideo;

final readonly class PassoConversaoVideoDTO
{
    /**
     * @param list<string> $argumentos
     */
    public function __construct(
        public array $argumentos,
        public float $duracaoEsperadaSegundos,
        public string $rotulo,
    ) {
    }
}
