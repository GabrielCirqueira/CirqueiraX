<?php

declare(strict_types=1);

namespace App\Service\LetraPainel;

use App\Entity\TokenLetraPainel;
use App\Entity\Usuario;
use App\Repository\TokenLetraPainelRepository;

final readonly class ListarTokensLetraPainelService
{
    public function __construct(
        private TokenLetraPainelRepository $tokenRepository,
    ) {
    }

    /**
     * @return list<TokenLetraPainel>
     */
    public function executar(Usuario $usuario): array
    {
        return $this->tokenRepository->listarAtivosDoUsuario($usuario);
    }
}
