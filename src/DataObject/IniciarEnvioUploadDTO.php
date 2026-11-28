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
        #[Assert\PositiveOrZero]
        public ?int $modificadoEmMs = null,
        #[Assert\Regex(pattern: '/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/', message: 'Data e horário inválidos.')]
        public ?string $dataCaptura = null,
    ) {
    }
}
