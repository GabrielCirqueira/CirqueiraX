<?php

declare(strict_types=1);

namespace App\DataObject\EditorMidias;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class SalvarEstadoProjetoMidiasDTO
{
    /**
     * @param array<string, array<string, mixed>> $itens
     */
    public function __construct(
        #[Assert\Count(max: 1500, maxMessage: 'Foram enviados itens demais de uma vez.')]
        public array $itens = [],
    ) {}
}
