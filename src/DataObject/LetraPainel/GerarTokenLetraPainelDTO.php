<?php

declare(strict_types=1);

namespace App\DataObject\LetraPainel;

use App\Entity\TokenLetraPainel;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class GerarTokenLetraPainelDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'Dê um nome ao aparelho, por exemplo "PC de casa".')]
        #[Assert\Length(max: TokenLetraPainel::TAMANHO_MAXIMO_NOME, maxMessage: 'Use no máximo {{ limit }} caracteres.')]
        public string $nomeAparelho = '',
    ) {
    }
}
