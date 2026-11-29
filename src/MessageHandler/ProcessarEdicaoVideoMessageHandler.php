<?php

declare(strict_types=1);

namespace App\MessageHandler;

use App\Message\ProcessarEdicaoVideoMessage;
use App\Service\EditorVideo\ProcessarEdicaoVideoService;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler]
final readonly class ProcessarEdicaoVideoMessageHandler
{
    public function __construct(
        private ProcessarEdicaoVideoService $processarEdicaoVideoService,
    ) {
    }

    public function __invoke(ProcessarEdicaoVideoMessage $message): void
    {
        $this->processarEdicaoVideoService->executar($message->usuarioId, $message->sessaoId);
    }
}
