<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class EnviarSaidaProjetoBibliotecaDTO
{
    public function __construct(
        public ?string $categoriaId = null,
        #[Assert\Length(max: 40)]
        public ?string $dataCaptura = null,
    ) {
    }
}
