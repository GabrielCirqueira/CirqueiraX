<?php

declare(strict_types=1);

namespace App\Service\AzureDevops;

use App\Entity\ContaAzureDevops;
use App\Entity\Usuario;
use App\Repository\ContaAzureDevopsRepository;

final readonly class ObterStatusAzureDevopsService
{
    public function __construct(
        private ContaAzureDevopsRepository $contaRepository,
    ) {
    }

    public function executar(Usuario $usuario): ?ContaAzureDevops
    {
        return $this->contaRepository->buscarDoUsuario($usuario);
    }
}
