<?php

declare(strict_types=1);

namespace App\DataObject\EditorImagem;

final readonly class ArquivoProjetoImagemDTO
{
    public function __construct(
        private string $caminhoFisico,
        private string $mimeType,
        private string $nomeArquivo,
    ) {}

    public function caminhoFisico(): string
    {
        return $this->caminhoFisico;
    }

    public function mimeType(): string
    {
        return $this->mimeType;
    }

    public function nomeArquivo(): string
    {
        return $this->nomeArquivo;
    }
}
