<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class IniciarDeItemMidiasEditorVideoDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'O projeto é obrigatório.')]
        #[Assert\Uuid(message: 'O projeto é inválido.')]
        public string $projetoUuid,
        #[Assert\NotBlank(message: 'A mídia é obrigatória.')]
        #[Assert\Uuid(message: 'A mídia é inválida.')]
        public string $itemUuid,
    ) {}
}
