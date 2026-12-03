<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

final readonly class MetadataVideoInspecionadoDTO
{
    public function __construct(
        public float $duracaoSegundos,
        public int $largura,
        public int $altura,
        public bool $temAudio,
        public string $codecVideo,
        public bool $hdr = false,
    ) {
    }
}
