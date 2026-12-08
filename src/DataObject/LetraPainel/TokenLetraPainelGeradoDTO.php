<?php

declare(strict_types=1);

namespace App\DataObject\LetraPainel;

use App\Entity\TokenLetraPainel;

final readonly class TokenLetraPainelGeradoDTO
{
    public function __construct(
        public TokenLetraPainel $token,
        #[\SensitiveParameter]
        public string $textoToken,
    ) {
    }
}
