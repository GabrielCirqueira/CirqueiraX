<?php

declare(strict_types=1);

namespace App\Message;

final readonly class ProcessarConversaoVideoMessage
{
    public function __construct(
        public int $usuarioId,
        public string $tarefaId,
    ) {
    }

    public function usuarioId(): int
    {
        return $this->usuarioId;
    }

    public function tarefaId(): string
    {
        return $this->tarefaId;
    }
}
