<?php

declare(strict_types=1);

namespace App\Controller\Video;

use App\Controller\Common\DefaultController;
use App\DataObject\BaixarVideoDTO;
use App\Entity\Usuario;
use App\Service\Video\PedidoDownloadService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/v1/downloads', name: 'api_downloads_')]
final class DownloadController extends DefaultController
{
    public function __construct(
        private readonly PedidoDownloadService $pedidoDownloadService,
    ) {
    }

    #[Route('', name: 'solicitar', methods: ['POST'])]
    public function solicitar(#[MapRequestPayload] BaixarVideoDTO $dto, #[CurrentUser] Usuario $usuario): Response
    {
        $pedido = $this->pedidoDownloadService->solicitar($usuario, $dto->url(), $dto->categoriaId());

        return $this->success($pedido, Response::HTTP_ACCEPTED);
    }

    #[Route('/{id}', name: 'consultar', requirements: ['id' => '[a-f0-9]{32}'], methods: ['GET'])]
    public function consultar(string $id, #[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->pedidoDownloadService->consultar($usuario, $id));
    }
}
