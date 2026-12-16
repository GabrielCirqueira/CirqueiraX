<?php

declare(strict_types=1);

namespace App\DataObject\EditorMidias;

use App\Entity\ItemProjetoEditorMidias;
use App\Entity\ProjetoEditorMidias;

final readonly class ProjetoMidiasComItensDTO
{
    /**
     * @param list<ItemProjetoEditorMidias> $itens
     */
    public function __construct(
        public ProjetoEditorMidias $projeto,
        public array $itens,
    ) {}
}
