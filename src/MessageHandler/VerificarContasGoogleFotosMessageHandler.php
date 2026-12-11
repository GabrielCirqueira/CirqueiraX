<?php

declare(strict_types=1);

namespace App\MessageHandler;

use App\Message\VerificarContasGoogleFotosMessage;
use App\Service\GoogleFotos\VerificarContasGoogleFotosService;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler]
final readonly class VerificarContasGoogleFotosMessageHandler
{
    public function __construct(
        private VerificarContasGoogleFotosService $verificarContasService,
    ) {}

    public function __invoke(VerificarContasGoogleFotosMessage $message): void
    {
        $this->verificarContasService->executar();
    }
}
