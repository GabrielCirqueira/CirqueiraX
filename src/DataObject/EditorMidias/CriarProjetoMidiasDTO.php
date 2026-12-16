<?php

declare(strict_types=1);

namespace App\DataObject\EditorMidias;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class CriarProjetoMidiasDTO
{
    public function __construct(
        #[Assert\Length(max: 255, maxMessage: 'O título pode ter no máximo 255 caracteres.')]
        public ?string $titulo = null,
    ) {}
}
