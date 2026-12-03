<?php

declare(strict_types=1);

namespace App\MessageHandler;

use App\Message\GerarPreviaCorVideoMessage;
use App\Service\EditorVideo\GerarPreviaCorVideoService;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler]
final readonly class GerarPreviaCorVideoMessageHandler
{
    public function __construct(
        private GerarPreviaCorVideoService $gerarPreviaCorVideoService,
    ) {
    }

    public function __invoke(GerarPreviaCorVideoMessage $message): void
    {
        $this->gerarPreviaCorVideoService->executar($message->usuarioId, $message->sessaoId);
    }
}
