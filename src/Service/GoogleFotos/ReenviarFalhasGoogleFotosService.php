<?php

declare(strict_types=1);

namespace App\Service\GoogleFotos;

use App\Entity\Usuario;
use App\Message\EnviarGoogleFotosMessage;
use App\Repository\MediaItemRepository;
use App\Repository\RegistroEnvioGoogleFotosRepository;
use Symfony\Component\Messenger\MessageBusInterface;

final readonly class ReenviarFalhasGoogleFotosService
{
    private const int LIMITE_POR_CHAMADA = 500;

    public function __construct(
        private RegistroEnvioGoogleFotosRepository $registroRepository,
        private MediaItemRepository $mediaItemRepository,
        private MessageBusInterface $messageBus,
    ) {}

    /**
     * Reenfileira todas as mídias do usuário cujo envio falhou e que ainda não estão no Google Fotos.
     */
    public function reenviarTodas(Usuario $usuario): int
    {
        $total = 0;
        foreach ($this->registroRepository->buscarUuidsMidiasComFalha($usuario, self::LIMITE_POR_CHAMADA) as $mediaItemUuid) {
            $mediaItem = $this->mediaItemRepository->buscarPorUuid($mediaItemUuid);
            if (null === $mediaItem || $mediaItem->isEnviadoGoogleFotos()) {
                continue;
            }

            $this->messageBus->dispatch(new EnviarGoogleFotosMessage($mediaItemUuid, reenvioManual: true));
            ++$total;
        }

        return $total;
    }
}
