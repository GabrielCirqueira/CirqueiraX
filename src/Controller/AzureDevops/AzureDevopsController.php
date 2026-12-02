<?php

declare(strict_types=1);

namespace App\Controller\AzureDevops;

use App\Controller\Common\DefaultController;
use App\DataObject\AzureDevops\ConectarAzureDevopsDTO;
use App\DataObject\AzureDevops\ExplorarItemAzureDevopsDTO;
use App\Entity\Usuario;
use App\Serializer\ContaAzureDevopsSerializer;
use App\Service\AzureDevops\ConectarAzureDevopsService;
use App\Service\AzureDevops\DesconectarAzureDevopsService;
use App\Service\AzureDevops\ExplorarArvoreAzureDevopsService;
use App\Service\AzureDevops\ObterStatusAzureDevopsService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/v1/azure-devops', name: 'api_azure_devops_')]
final class AzureDevopsController extends DefaultController
{
    public function __construct(
        private readonly ConectarAzureDevopsService $conectarService,
        private readonly DesconectarAzureDevopsService $desconectarService,
        private readonly ObterStatusAzureDevopsService $obterStatusService,
        private readonly ExplorarArvoreAzureDevopsService $explorarService,
        private readonly ContaAzureDevopsSerializer $serializer,
    ) {
    }

    #[Route('/status', name: 'status', methods: ['GET'])]
    public function status(#[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->serializer->serializar($this->obterStatusService->executar($usuario)));
    }

    #[Route('/conectar', name: 'conectar', methods: ['POST'])]
    public function conectar(#[CurrentUser] Usuario $usuario, #[MapRequestPayload] ConectarAzureDevopsDTO $dto): Response
    {
        return $this->success($this->serializer->serializar($this->conectarService->executar($usuario, $dto)));
    }

    #[Route('/desconectar', name: 'desconectar', methods: ['POST'])]
    public function desconectar(#[CurrentUser] Usuario $usuario): Response
    {
        $this->desconectarService->executar($usuario);

        return $this->success(['desconectado' => true]);
    }

    #[Route('/explorar', name: 'explorar', methods: ['POST'])]
    public function explorar(#[CurrentUser] Usuario $usuario, #[MapRequestPayload] ExplorarItemAzureDevopsDTO $dto): Response
    {
        return $this->success($this->explorarService->executar($usuario, $dto->referencia)->paraArray());
    }
}
