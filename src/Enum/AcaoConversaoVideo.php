<?php

declare(strict_types=1);

namespace App\Enum;

enum AcaoConversaoVideo: string
{
    case Comprimir = 'comprimir';
    case Converter = 'converter';
    case ExtrairAudio = 'extrair_audio';
    case GerarGif = 'gerar_gif';

    public function isComprimir(): bool
    {
        return self::Comprimir === $this;
    }

    public function isConverter(): bool
    {
        return self::Converter === $this;
    }

    public function isExtrairAudio(): bool
    {
        return self::ExtrairAudio === $this;
    }

    public function isGerarGif(): bool
    {
        return self::GerarGif === $this;
    }

    public function sufixoNomeArquivo(): string
    {
        return match ($this) {
            self::Comprimir => '_comprimido',
            self::Converter => '_convertido',
            self::ExtrairAudio, self::GerarGif => '',
        };
    }
}
