<?php

declare(strict_types=1);

namespace App\DataObject\AzureDevops;

final readonly class CredenciaisAzureDevopsDTO
{
    public function __construct(
        public string $organizacao,
        #[\SensitiveParameter]
        public string $token,
    ) {
    }
}
