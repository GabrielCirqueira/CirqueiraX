<?php

declare(strict_types=1);

namespace App\DataObject\EditorMidias;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class RenomearProjetoMidiasDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'Informe um título para o projeto.')]
        #[Assert\Length(max: 255, maxMessage: 'O título pode ter no máximo 255 caracteres.')]
        public string $titulo,
    ) {}
}
