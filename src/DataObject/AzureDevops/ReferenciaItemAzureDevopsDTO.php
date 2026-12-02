<?php

declare(strict_types=1);

namespace App\DataObject\AzureDevops;

final readonly class ReferenciaItemAzureDevopsDTO
{
    public function __construct(
        public int $id,
        public ?string $organizacao,
    ) {
    }
}
