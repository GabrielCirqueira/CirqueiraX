<?php

declare(strict_types=1);

namespace App\Service\AzureDevops;

use App\DataObject\AzureDevops\ConectarAzureDevopsDTO;
use App\DataObject\AzureDevops\CredenciaisAzureDevopsDTO;
use App\Domain\AzureDevops\InterpretadorReferenciaAzureDevops;
use App\Entity\ContaAzureDevops;
use App\Entity\Usuario;
use App\Interface\AzureDevopsInterface;
use App\Interface\CriptografiaInterface;
use App\Repository\ContaAzureDevopsRepository;

final readonly class ConectarAzureDevopsService
{
    public function __construct(
        private ContaAzureDevopsRepository $contaRepository,
        private AzureDevopsInterface $azureDevops,
        private CriptografiaInterface $criptografia,
        private InterpretadorReferenciaAzureDevops $interpretador,
    ) {
    }

    public function executar(Usuario $usuario, ConectarAzureDevopsDTO $dto): ContaAzureDevops
    {
        $credenciais = new CredenciaisAzureDevopsDTO($this->interpretador->normalizarOrganizacao($dto->organizacao), trim($dto->token));
        $nomeUsuario = $this->azureDevops->identificarUsuario($credenciais);
        $this->azureDevops->verificarAcessoItens($credenciais);

        $tokenCriptografado = $this->criptografia->criptografar($credenciais->token);
        $conta = $this->contaRepository->buscarDoUsuario($usuario);
        if (null === $conta) {
            $conta = new ContaAzureDevops($usuario, $credenciais->organizacao, $tokenCriptografado);
        }

        $conta->conectar($credenciais->organizacao, $tokenCriptografado, $nomeUsuario);
        $this->contaRepository->salvar($conta);

        return $conta;
    }
}
