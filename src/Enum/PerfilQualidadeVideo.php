<?php

declare(strict_types=1);

namespace App\Enum;

enum PerfilQualidadeVideo: string
{
    case SemPerdas = 'sem_perdas';
    case Alta = 'alta';
    case Equilibrada = 'equilibrada';
    case Maxima = 'maxima';

    public function isSemPerdas(): bool
    {
        return self::SemPerdas === $this;
    }

    public function crfH264(): int
    {
        return match ($this) {
            self::SemPerdas => 16,
            self::Alta => 20,
            self::Equilibrada => 23,
            self::Maxima => 28,
        };
    }

    public function crfH265(): int
    {
        return match ($this) {
            self::SemPerdas => 19,
            self::Alta => 22,
            self::Equilibrada => 26,
            self::Maxima => 30,
        };
    }

    public function crfVp9(): int
    {
        return match ($this) {
            self::SemPerdas => 22,
            self::Alta => 28,
            self::Equilibrada => 32,
            self::Maxima => 38,
        };
    }

    public function presetX26x(): string
    {
        return self::Maxima === $this ? 'slow' : 'medium';
    }

    public function bitrateAudioKbps(): int
    {
        return match ($this) {
            self::SemPerdas => 256,
            self::Alta => 192,
            self::Equilibrada => 160,
            self::Maxima => 128,
        };
    }
}
