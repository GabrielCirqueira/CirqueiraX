<?php

declare(strict_types=1);

namespace App\DataObject\LetraPainel;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class BuscarLetraPainelDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'Informe o nome da música.')]
        #[Assert\Length(max: 255)]
        public string $titulo = '',
        #[Assert\NotBlank(message: 'Informe o artista.')]
        #[Assert\Length(max: 255)]
        public string $artista = '',
        #[Assert\Length(max: 64)]
        public ?string $codigoFaixa = null,
        #[Assert\Length(max: 255)]
        public ?string $album = null,
        #[Assert\PositiveOrZero]
        public int $duracaoMs = 0,
        #[Assert\Choice(choices: ['video', 'navegador', 'outro'], message: 'Origem inválida.')]
        public ?string $origem = null,
    ) {
    }
}
