<?php

declare(strict_types=1);

namespace App\Enum;

enum ResolucaoSaidaVideo: string
{
    case Original = 'original';
    case P1080 = '1080p';
    case P720 = '720p';
    case P480 = '480p';
    case P360 = '360p';

    public function isOriginal(): bool
    {
        return self::Original === $this;
    }

    public function alturaMaxima(): ?int
    {
        return match ($this) {
            self::Original => null,
            self::P1080 => 1080,
            self::P720 => 720,
            self::P480 => 480,
            self::P360 => 360,
        };
    }
}
