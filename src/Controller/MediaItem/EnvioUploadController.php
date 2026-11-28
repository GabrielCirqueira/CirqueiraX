<?php

declare(strict_types=1);

namespace App\Controller\MediaItem;

use App\Controller\Common\DefaultController;
use App\DataObject\IniciarEnvioUploadDTO;
use App\DataObject\SessaoUploadManual;
use App\Domain\MediaItem\RegrasUploadManual;
use App\Entity\Usuario;
use App\Enum\FuncionalidadeSistema;
use App\Exception\MediaItem\UploadManualException;
use App\Repository\MediaItemRepository;
use App\Security\Attribute\RequerPermissao;
use App\Serializer\MediaItemSerializer;
use App\Service\MediaItem\Upload\EnvioEmPartesUploadService;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/v1/media-itens/upload/envios', name: 'api_media_itens_envio_')]
#[RequerPermissao(FuncionalidadeSistema::UploadManual)]
final class EnvioUploadController extends DefaultController
{
    public function __construct(
        private readonly EnvioEmPartesUploadService $envioService,
        private readonly MediaItemRepository $mediaItemRepository,
        private readonly MediaItemSerializer $mediaItemSerializer,
    ) {
    }

    #[Route('', name: 'iniciar', methods: ['POST'])]
    public function iniciar(#[CurrentUser] Usuario $usuario, #[MapRequestPayload] IniciarEnvioUploadDTO $dto): Response
    {
        return $this->created($this->normalizar($this->envioService->iniciar($usuario, $dto)));
    }

    #[Route('/{id}/partes/{indice}', name: 'parte', requirements: ['indice' => '\d+'], methods: ['PUT'])]
    public function receberParte(#[CurrentUser] Usuario $usuario, Request $request, string $id, int $indice): Response
    {
        $conteudo = $request->getContent(true);
        if (!is_resource($conteudo)) {
            throw UploadManualException::parteInvalida();
        }

        $sessao = $this->envioService->receberParte($usuario, $id, $indice, $conteudo);

        return $this->success(['recebidas' => count($sessao->partesRecebidas), 'total' => $sessao->totalPartes()]);
    }

    #[Route('/{id}/concluir', name: 'concluir', methods: ['POST'])]
    public function concluir(#[CurrentUser] Usuario $usuario, string $id): Response
    {
        return $this->success($this->normalizar($this->envioService->concluir($usuario, $id)), Response::HTTP_ACCEPTED);
    }

    #[Route('/{id}', name: 'consultar', methods: ['GET'])]
    public function consultar(#[CurrentUser] Usuario $usuario, string $id): Response
    {
        return $this->success($this->normalizar($this->envioService->consultar($usuario, $id)));
    }

    #[Route('/{id}', name: 'cancelar', methods: ['DELETE'])]
    public function cancelar(#[CurrentUser] Usuario $usuario, string $id): Response
    {
        $this->envioService->cancelar($usuario, $id);

        return $this->noContent();
    }

    /**
     * @return array<string, mixed>
     */
    private function normalizar(SessaoUploadManual $sessao): array
    {
        $mediaItem = null === $sessao->mediaItemUuid ? null : $this->mediaItemRepository->buscarPorUuid($sessao->mediaItemUuid);

        return [
            'id' => $sessao->id,
            'status' => $sessao->status->value,
            'tamanhoParteBytes' => RegrasUploadManual::TAMANHO_PARTE_BYTES,
            'totalPartes' => $sessao->totalPartes(),
            'partesRecebidas' => $sessao->partesRecebidas,
            'erro' => $sessao->erro,
            'mediaItem' => null === $mediaItem ? null : $this->mediaItemSerializer->normalizar($mediaItem),
        ];
    }
}
