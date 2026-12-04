<?php

declare(strict_types=1);

namespace App\Controller\EditorImagem;

use App\Controller\Common\DefaultController;
use App\DataObject\EditorImagem\SalvarPresetAjusteImagemDTO;
use App\Entity\Usuario;
use App\Enum\FuncionalidadeSistema;
use App\Security\Attribute\RequerPermissao;
use App\Serializer\PresetAjusteImagemSerializer;
use App\Service\EditorImagem\PresetAjusteImagemService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/v1/editor-imagem/presets-ajuste', name: 'api_editor_imagem_presets_ajuste_')]
#[RequerPermissao(FuncionalidadeSistema::EditorImagem)]
final class PresetAjusteImagemController extends DefaultController
{
    public function __construct(
        private readonly PresetAjusteImagemService $presetService,
        private readonly PresetAjusteImagemSerializer $presetSerializer,
    ) {}

    #[Route('', name: 'listar', methods: ['GET'])]
    public function listar(#[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->presetSerializer->normalizarLista($this->presetService->listar($usuario)));
    }

    #[Route('', name: 'criar', methods: ['POST'])]
    public function criar(
        #[CurrentUser] Usuario $usuario,
        #[MapRequestPayload] SalvarPresetAjusteImagemDTO $dto,
    ): Response {
        return $this->created($this->presetSerializer->normalizar($this->presetService->criar($dto, $usuario)));
    }

    #[Route('/{uuid}', name: 'atualizar', methods: ['PUT'])]
    public function atualizar(
        string $uuid,
        #[CurrentUser] Usuario $usuario,
        #[MapRequestPayload] SalvarPresetAjusteImagemDTO $dto,
    ): Response {
        return $this->success($this->presetSerializer->normalizar($this->presetService->atualizar($uuid, $dto, $usuario)));
    }

    #[Route('/{uuid}', name: 'apagar', methods: ['DELETE'])]
    public function apagar(string $uuid, #[CurrentUser] Usuario $usuario): Response
    {
        $this->presetService->apagar($uuid, $usuario);

        return $this->noContent();
    }
}
