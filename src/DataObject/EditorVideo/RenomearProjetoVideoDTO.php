<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class RenomearProjetoVideoDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'Informe o novo título do projeto.')]
        #[Assert\Length(max: 160)]
        public string $titulo,
    ) {
    }
}
