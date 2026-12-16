<?php

declare(strict_types=1);

namespace App\Enum;

enum TipoItemProjetoMidias: string
{
    case Imagem = 'imagem';
    case Video = 'video';

    public function isVideo(): bool
    {
        return self::Video === $this;
    }

    public function isImagem(): bool
    {
        return self::Imagem === $this;
    }
}
