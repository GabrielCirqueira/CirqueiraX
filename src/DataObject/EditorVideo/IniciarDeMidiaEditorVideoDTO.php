<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class IniciarDeMidiaEditorVideoDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'O UUID da mídia é obrigatório.')]
        #[Assert\Uuid(message: 'O UUID da mídia é inválido.')]
        public string $mediaItemUuid,
    ) {
    }
}
