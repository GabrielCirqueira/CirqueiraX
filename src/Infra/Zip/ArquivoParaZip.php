<?php

declare(strict_types=1);

namespace App\Infra\Zip;

final readonly class ArquivoParaZip
{
    public function __construct(
        public string $caminho,
        public string $nome,
        public int $tamanhoBytes,
        public int $modificadoEm,
    ) {
    }
}
