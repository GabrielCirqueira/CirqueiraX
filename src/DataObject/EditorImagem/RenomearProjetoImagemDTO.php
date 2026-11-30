<?php

declare(strict_types=1);

namespace App\DataObject\EditorImagem;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class RenomearProjetoImagemDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'O título do projeto é obrigatório.')]
        #[Assert\Length(min: 1, max: 255, maxMessage: 'O título deve ter no máximo 255 caracteres.')]
        private string $titulo,
    ) {}

    public function titulo(): string
    {
        return trim($this->titulo);
    }
}
