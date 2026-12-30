<?php

declare(strict_types=1);

namespace App\Enum;

enum CodecVideoSaida: string
{
    case H264 = 'h264';
    case H265 = 'h265';
    case Copiar = 'copiar';

    public function isH264(): bool
    {
        return self::H264 === $this;
    }

    public function isH265(): bool
    {
        return self::H265 === $this;
    }

    public function isCopiar(): bool
    {
        return self::Copiar === $this;
    }
}
