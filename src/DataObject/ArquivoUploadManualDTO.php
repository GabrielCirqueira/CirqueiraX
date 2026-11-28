<?php

declare(strict_types=1);

namespace App\DataObject;

final readonly class ArquivoUploadManualDTO
{
    /**
     * @param array<string, mixed> $metadata
     */
    public function __construct(
        public string $caminhoArquivo,
        public ?string $nomeOriginal = null,
        public ?string $categoriaId = null,
        public array $metadata = [],
    ) {
    }
}
