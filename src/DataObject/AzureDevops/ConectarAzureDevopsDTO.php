<?php

declare(strict_types=1);

namespace App\DataObject\AzureDevops;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class ConectarAzureDevopsDTO
{
    public const int TAMANHO_MAXIMO_ORGANIZACAO = 200;
    public const int TAMANHO_MAXIMO_TOKEN = 500;

    public function __construct(
        #[Assert\NotBlank(message: 'Informe a organização do Azure DevOps.')]
        #[Assert\Length(max: self::TAMANHO_MAXIMO_ORGANIZACAO, maxMessage: 'A organização informada é longa demais.')]
        public string $organizacao,
        #[Assert\NotBlank(message: 'Cole o token de acesso pessoal (PAT).')]
        #[Assert\Length(max: self::TAMANHO_MAXIMO_TOKEN, maxMessage: 'O token colado é longo demais. Copie só o token gerado.')]
        #[\SensitiveParameter]
        public string $token,
    ) {
    }
}
