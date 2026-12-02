<?php

declare(strict_types=1);

namespace App\DataObject\AzureDevops;

final readonly class LigacaoHierarquiaAzureDevopsDTO
{
    public function __construct(
        public int $pai,
        public int $filho,
    ) {
    }
}
