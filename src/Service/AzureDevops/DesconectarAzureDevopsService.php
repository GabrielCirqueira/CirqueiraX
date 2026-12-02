<?php

declare(strict_types=1);

namespace App\Service\AzureDevops;

use App\Entity\Usuario;
use App\Repository\ContaAzureDevopsRepository;

final readonly class DesconectarAzureDevopsService
{
    public function __construct(
        private ContaAzureDevopsRepository $contaRepository,
    ) {
    }

    public function executar(Usuario $usuario): void
    {
        $conta = $this->contaRepository->buscarDoUsuario($usuario);
        if (null === $conta) {
            return;
        }

        $this->contaRepository->remover($conta);
    }
}
