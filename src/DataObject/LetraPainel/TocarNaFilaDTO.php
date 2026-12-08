<?php

declare(strict_types=1);

namespace App\DataObject\LetraPainel;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class TocarNaFilaDTO
{
    private const string PADRAO_CODIGO = '/^[A-Za-z0-9]{22}$/';

    public function __construct(
        #[Assert\Regex(pattern: self::PADRAO_CODIGO)]
        public string $codigo,
    ) {
    }
}
