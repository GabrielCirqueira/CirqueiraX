<?php

declare(strict_types=1);

namespace App\DataObject\AzureDevops;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class ExplorarItemAzureDevopsDTO
{
    public const int TAMANHO_MAXIMO_REFERENCIA = 1000;

    public function __construct(
        #[Assert\NotBlank(message: 'Cole o link do item ou digite o número dele.')]
        #[Assert\Length(max: self::TAMANHO_MAXIMO_REFERENCIA, maxMessage: 'O link colado é longo demais.')]
        public string $referencia,
    ) {
    }
}
