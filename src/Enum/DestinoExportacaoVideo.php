<?php

declare(strict_types=1);

namespace App\Enum;

enum DestinoExportacaoVideo: string
{
    case ApenasBaixar = 'apenas_baixar';
    case SalvarBiblioteca = 'salvar_biblioteca';

    public function isApenasBaixar(): bool
    {
        return self::ApenasBaixar === $this;
    }

    public function isSalvarBiblioteca(): bool
    {
        return self::SalvarBiblioteca === $this;
    }
}
