<?php

declare(strict_types=1);

namespace App\MessageHandler;

use App\Message\ProcessarConversaoVideoMessage;
use App\Service\ConversorVideo\ProcessarConversaoVideoService;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler]
final readonly class ProcessarConversaoVideoMessageHandler
{
    public function __construct(
        private ProcessarConversaoVideoService $processarConversaoVideoService,
    ) {
    }

    public function __invoke(ProcessarConversaoVideoMessage $message): void
    {
        $this->processarConversaoVideoService->executar($message->usuarioId(), $message->tarefaId());
    }
}
