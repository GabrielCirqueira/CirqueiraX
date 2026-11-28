<?php

declare(strict_types=1);

namespace App\MessageHandler;

use App\Message\AtualizarYtDlpMessage;
use App\Service\Video\AtualizarYtDlpService;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler]
final readonly class AtualizarYtDlpMessageHandler
{
    public function __construct(
        private AtualizarYtDlpService $atualizarYtDlp,
    ) {
    }

    public function __invoke(AtualizarYtDlpMessage $message): void
    {
        $this->atualizarYtDlp->executar();
    }
}
