<?php

declare(strict_types=1);

namespace App\Interface;

use App\DataObject\ConversorVideo\MetadataVideoOrigemDTO;
use App\DataObject\ConversorVideo\PlanoConversaoVideoDTO;

interface ConversorVideoInterface
{
    public function inspecionar(string $caminho): MetadataVideoOrigemDTO;

    /**
     * @param callable(int, string): void $aoProgredir
     * @param callable(): bool            $foiCancelado
     */
    public function converter(PlanoConversaoVideoDTO $plano, string $caminhoSaida, callable $aoProgredir, callable $foiCancelado): void;
}
