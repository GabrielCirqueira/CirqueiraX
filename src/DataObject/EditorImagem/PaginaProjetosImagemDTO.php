<?php

declare(strict_types=1);

namespace App\DataObject\EditorImagem;

use App\Entity\ProjetoEditorImagem;

final readonly class PaginaProjetosImagemDTO
{
    /**
     * @param list<ProjetoEditorImagem> $projetos
     */
    public function __construct(
        private array $projetos,
        private int $total,
    ) {}

    /**
     * @return list<ProjetoEditorImagem>
     */
    public function projetos(): array
    {
        return $this->projetos;
    }

    public function total(): int
    {
        return $this->total;
    }
}
