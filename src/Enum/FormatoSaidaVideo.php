<?php

declare(strict_types=1);

namespace App\Enum;

enum FormatoSaidaVideo: string
{
    case Mp4 = 'mp4';
    case Mkv = 'mkv';
    case Webm = 'webm';
    case Mov = 'mov';
    case Mp3 = 'mp3';
    case M4a = 'm4a';
    case Opus = 'opus';
    case Wav = 'wav';
    case Flac = 'flac';
    case Gif = 'gif';

    public function extensao(): string
    {
        return $this->value;
    }

    public function mime(): string
    {
        return match ($this) {
            self::Mp4 => 'video/mp4',
            self::Mkv => 'video/x-matroska',
            self::Webm => 'video/webm',
            self::Mov => 'video/quicktime',
            self::Mp3 => 'audio/mpeg',
            self::M4a => 'audio/mp4',
            self::Opus => 'audio/ogg',
            self::Wav => 'audio/wav',
            self::Flac => 'audio/flac',
            self::Gif => 'image/gif',
        };
    }

    public function isAudio(): bool
    {
        return in_array($this, [self::Mp3, self::M4a, self::Opus, self::Wav, self::Flac], true);
    }

    public function isGif(): bool
    {
        return self::Gif === $this;
    }

    public function isWebm(): bool
    {
        return self::Webm === $this;
    }

    public function isMp4OuMov(): bool
    {
        return self::Mp4 === $this || self::Mov === $this;
    }

    public function isAudioSemPerdas(): bool
    {
        return self::Wav === $this || self::Flac === $this;
    }

    public function isContainerDeVideo(): bool
    {
        return in_array($this, [self::Mp4, self::Mkv, self::Webm, self::Mov], true);
    }

    public function atendeAcao(AcaoConversaoVideo $acao): bool
    {
        return match ($acao) {
            AcaoConversaoVideo::Comprimir, AcaoConversaoVideo::Converter => $this->isContainerDeVideo(),
            AcaoConversaoVideo::ExtrairAudio => $this->isAudio(),
            AcaoConversaoVideo::GerarGif => $this->isGif(),
        };
    }
}
