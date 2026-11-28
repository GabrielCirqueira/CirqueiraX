<?php

declare(strict_types=1);

namespace App\Enum;

enum StatusSessaoUpload: string
{
    case Recebendo = 'recebendo';
    case Processando = 'processando';
    case Concluido = 'concluido';
    case Duplicado = 'duplicado';
    case Erro = 'erro';

    public function isFinal(): bool
    {
        return in_array($this, [self::Concluido, self::Duplicado, self::Erro], true);
    }
}
