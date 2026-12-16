<?php

declare(strict_types=1);

namespace App\DataObject\EditorMidias;

final readonly class ArquivoProjetoMidiasDTO
{
    public function __construct(
        public string $caminhoFisico,
        public string $mimeType,
        public string $nomeArquivo,
    ) {}
}
