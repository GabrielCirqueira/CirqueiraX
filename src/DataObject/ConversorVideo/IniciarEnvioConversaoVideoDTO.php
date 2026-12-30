<?php

declare(strict_types=1);

namespace App\DataObject\ConversorVideo;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class IniciarEnvioConversaoVideoDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'O nome do arquivo é obrigatório.')]
        #[Assert\Length(max: 255)]
        public string $nome,
        #[Assert\Positive(message: 'O tamanho do arquivo deve ser maior que zero.')]
        public int $tamanhoBytes,
        #[Assert\NotBlank(message: 'O tipo MIME do arquivo é obrigatório.')]
        #[Assert\Length(max: 120)]
        public string $tipoMime,
        public ?int $modificadoEmMs = null,
    ) {
    }
}
