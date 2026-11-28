<?php

declare(strict_types=1);

namespace App\DataObject;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class IniciarEnvioUploadDTO
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(max: 255)]
        public string $nome,
        #[Assert\Positive]
        public int $tamanhoBytes,
        #[Assert\NotBlank]
        public string $tipoMime,
        #[Assert\Uuid]
        public ?string $categoriaId = null,
    ) {
    }
}
