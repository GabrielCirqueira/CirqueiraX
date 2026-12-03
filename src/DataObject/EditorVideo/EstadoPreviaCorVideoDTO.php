<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

use App\Enum\StatusPreviaCorVideo;

final readonly class EstadoPreviaCorVideoDTO
{
    public function __construct(
        public ?StatusPreviaCorVideo $status = null,
        public int $progresso = 0,
    ) {
    }

    public static function vazio(): self
    {
        return new self();
    }

    public static function gerando(int $progresso): self
    {
        return new self(StatusPreviaCorVideo::Gerando, max(0, min(99, $progresso)));
    }

    public static function pronta(): self
    {
        return new self(StatusPreviaCorVideo::Pronta, 100);
    }

    public static function erro(): self
    {
        return new self(StatusPreviaCorVideo::Erro);
    }

    public function isPronta(): bool
    {
        return true === $this->status?->isPronta();
    }

    /**
     * @return array{status: ?string, progresso: int}
     */
    public function paraArray(): array
    {
        return [
            'status' => $this->status?->value,
            'progresso' => $this->progresso,
        ];
    }

    /**
     * @param array<string, mixed> $dados
     */
    public static function deArray(array $dados): self
    {
        return new self(
            StatusPreviaCorVideo::tryFrom((string) ($dados['status'] ?? '')),
            (int) ($dados['progresso'] ?? 0),
        );
    }
}
