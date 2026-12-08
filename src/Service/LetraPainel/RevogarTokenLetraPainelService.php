<?php

declare(strict_types=1);

namespace App\Service\LetraPainel;

use App\Entity\Usuario;
use App\Exception\LetraPainel\LetraPainelException;
use App\Repository\TokenLetraPainelRepository;
use Symfony\Component\Uid\Uuid;

final readonly class RevogarTokenLetraPainelService
{
    public function __construct(
        private TokenLetraPainelRepository $tokenRepository,
    ) {
    }

    public function executar(Usuario $usuario, string $uuid): void
    {
        if (!Uuid::isValid($uuid)) {
            throw LetraPainelException::tokenNaoEncontrado();
        }

        $token = $this->tokenRepository->buscarAtivoDoUsuario($usuario, Uuid::fromString($uuid))
            ?? throw LetraPainelException::tokenNaoEncontrado();

        $this->tokenRepository->salvar($token->revogar());
    }
}
