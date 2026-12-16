<?php

declare(strict_types=1);

namespace App\DataObject\EditorMidias;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class ConcluirItemProjetoMidiasDTO
{
    public function __construct(
        #[Assert\PositiveOrZero(message: 'A duração informada é inválida.')]
        public ?float $duracaoSegundos = null,
    ) {}
}
