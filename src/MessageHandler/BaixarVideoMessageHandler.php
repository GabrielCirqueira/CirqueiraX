<?php

declare(strict_types=1);

namespace App\MessageHandler;

use App\Message\BaixarVideoMessage;
use App\Repository\UsuarioRepository;
use App\Service\Video\BaixarVideoService;
use App\Service\Video\PedidoDownloadService;
use Psr\Log\LoggerInterface;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler]
final readonly class BaixarVideoMessageHandler
{
    public function __construct(
        private BaixarVideoService $baixarVideoService,
        private UsuarioRepository $usuarioRepository,
        private PedidoDownloadService $pedidoDownloadService,
        private LoggerInterface $logger,
    ) {
    }

    public function __invoke(BaixarVideoMessage $message): void
    {
        $pedidoId = $message->pedidoId();
        $usuario = $this->usuarioRepository->find($message->usuarioId());
        if (null === $usuario) {
            if (null !== $pedidoId) {
                $this->pedidoDownloadService->registrarErro($pedidoId, 'Usuário do pedido não encontrado.');
            }

            return;
        }

        if (null !== $pedidoId) {
            $this->pedidoDownloadService->registrarAndamento($pedidoId);
        }

        try {
            $mediaItem = $this->baixarVideoService->executar(
                $usuario,
                $message->url(),
                $message->origem(),
                $message->categoriaId()
            );
        } catch (\Throwable $erro) {
            if (null === $pedidoId) {
                throw $erro;
            }

            $this->logger->error('Falha no download do vídeo em segundo plano', [
                'url' => $message->url(),
                'erro' => $erro->getMessage(),
            ]);
            $this->pedidoDownloadService->registrarErro($pedidoId, $erro->getMessage());

            return;
        }

        if (null !== $pedidoId) {
            $this->pedidoDownloadService->registrarConclusao($pedidoId, $mediaItem);
        }
    }
}
