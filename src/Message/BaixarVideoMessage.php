<?php

declare(strict_types=1);

namespace App\Message;

use App\Enum\OrigemMedia;

final readonly class BaixarVideoMessage
{
    public OrigemMedia $origem;

    public function __construct(
        public int $usuarioId,
        public string $url,
        OrigemMedia|string $origem = OrigemMedia::BOT_TELEGRAM,
        public ?string $categoriaId = null,
        public ?string $pedidoId = null,
    ) {
        $this->origem = is_string($origem) ? (OrigemMedia::tryFrom($origem) ?? OrigemMedia::BOT_TELEGRAM) : $origem;
    }

    public function usuarioId(): int
    {
        return $this->usuarioId;
    }

    public function url(): string
    {
        return $this->url;
    }

    public function origem(): OrigemMedia
    {
        return $this->origem;
    }

    public function categoriaId(): ?string
    {
        return $this->categoriaId;
    }

    public function pedidoId(): ?string
    {
        return $this->pedidoId;
    }
}
