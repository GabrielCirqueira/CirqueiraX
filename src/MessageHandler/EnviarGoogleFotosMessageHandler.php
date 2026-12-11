<?php

declare(strict_types=1);

namespace App\MessageHandler;

use App\Enum\StatusMediaItem;
use App\Exception\GoogleFotos\GoogleFotosOAuthException;
use App\Message\EnviarGoogleFotosMessage;
use App\Repository\MediaItemRepository;
use App\Service\GoogleFotos\EnviarGoogleFotosService;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;
use Symfony\Component\Messenger\Exception\UnrecoverableMessageHandlingException;

#[AsMessageHandler]
final readonly class EnviarGoogleFotosMessageHandler
{
    public function __construct(
        private EnviarGoogleFotosService $enviarGoogleFotosService,
        private MediaItemRepository $mediaItemRepository,
    ) {}

    public function __invoke(EnviarGoogleFotosMessage $message): void
    {
        try {
            $this->enviarGoogleFotosService->executar($message->mediaItemUuid(), reenvioManual: $message->reenvioManual());
        } catch (\Throwable $e) {
            $mediaItem = $this->mediaItemRepository->buscarPorUuid($message->mediaItemUuid());
            if (null !== $mediaItem) {
                $mediaItem->setErroMotivo($e->getMessage());
                if (StatusMediaItem::ERRO !== $mediaItem->status()) {
                    $mediaItem->transicionarPara(StatusMediaItem::ERRO);
                }
                $this->mediaItemRepository->salvar($mediaItem);
            }
            if ($e instanceof GoogleFotosOAuthException) {
                throw new UnrecoverableMessageHandlingException($e->getMessage(), 0, $e);
            }

            throw $e;
        }
    }
}
