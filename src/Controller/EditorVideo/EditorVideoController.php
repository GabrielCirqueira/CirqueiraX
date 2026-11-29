<?php

declare(strict_types=1);

namespace App\Controller\EditorVideo;

use App\Controller\Common\DefaultController;
use App\DataObject\EditorVideo\ExportarEdicaoVideoDTO;
use App\DataObject\EditorVideo\IniciarDeMidiaEditorVideoDTO;
use App\DataObject\EditorVideo\IniciarEnvioEditorVideoDTO;
use App\DataObject\EditorVideo\SessaoEditorVideo;
use App\Domain\EditorVideo\RegrasEditorVideo;
use App\Entity\Usuario;
use App\Enum\FuncionalidadeSistema;
use App\Exception\EditorVideo\EditorVideoException;
use App\Repository\MediaItemRepository;
use App\Security\Attribute\RequerPermissao;
use App\Serializer\MediaItemSerializer;
use App\Service\EditorVideo\GerenciarSessaoEditorVideoService;
use App\Service\EditorVideo\SolicitarExportacaoVideoService;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/v1/editor-video', name: 'api_editor_video_')]
#[RequerPermissao(FuncionalidadeSistema::EditorVideo)]
final class EditorVideoController extends DefaultController
{
    public function __construct(
        private readonly GerenciarSessaoEditorVideoService $gerenciarSessaoService,
        private readonly SolicitarExportacaoVideoService $solicitarExportacaoService,
        private readonly MediaItemRepository $mediaItemRepository,
        private readonly MediaItemSerializer $mediaItemSerializer,
    ) {
    }

    #[Route('/sessoes/envio', name: 'iniciar_envio', methods: ['POST'])]
    public function iniciarEnvio(#[CurrentUser] Usuario $usuario, #[MapRequestPayload] IniciarEnvioEditorVideoDTO $dto): Response
    {
        return $this->created($this->normalizarSessao($this->gerenciarSessaoService->iniciarEnvio($usuario, $dto)));
    }

    #[Route('/sessoes/midia', name: 'iniciar_midia', methods: ['POST'])]
    public function iniciarDeMidia(#[CurrentUser] Usuario $usuario, #[MapRequestPayload] IniciarDeMidiaEditorVideoDTO $dto): Response
    {
        return $this->created($this->normalizarSessao($this->gerenciarSessaoService->iniciarDeMidia($usuario, $dto)));
    }

    #[Route('/sessoes/{id}/partes/{indice}', name: 'receber_parte', requirements: ['indice' => '\d+'], methods: ['PUT'])]
    public function receberParte(#[CurrentUser] Usuario $usuario, Request $request, string $id, int $indice): Response
    {
        $conteudo = $request->getContent(true);
        if (!is_resource($conteudo)) {
            throw EditorVideoException::parteInvalida();
        }

        $sessao = $this->gerenciarSessaoService->receberParte($usuario, $id, $indice, $conteudo);

        return $this->success(['recebidas' => count($sessao->partesRecebidas), 'total' => $sessao->totalPartes()]);
    }

    #[Route('/sessoes/{id}/concluir-envio', name: 'concluir_envio', methods: ['POST'])]
    public function concluirEnvio(#[CurrentUser] Usuario $usuario, string $id): Response
    {
        return $this->success($this->normalizarSessao($this->gerenciarSessaoService->concluirEnvio($usuario, $id)));
    }

    #[Route('/sessoes/{id}/exportar', name: 'exportar', methods: ['POST'])]
    public function exportar(#[CurrentUser] Usuario $usuario, string $id, #[MapRequestPayload] ExportarEdicaoVideoDTO $dto): Response
    {
        return $this->success(
            $this->normalizarSessao($this->solicitarExportacaoService->executar($usuario, $id, $dto)),
            Response::HTTP_ACCEPTED,
        );
    }

    #[Route('/sessoes/{id}', name: 'consultar', methods: ['GET'])]
    public function consultar(#[CurrentUser] Usuario $usuario, string $id): Response
    {
        return $this->success($this->normalizarSessao($this->gerenciarSessaoService->consultar($usuario, $id)));
    }

    #[Route('/sessoes/{id}', name: 'cancelar', methods: ['DELETE'])]
    public function cancelar(#[CurrentUser] Usuario $usuario, string $id): Response
    {
        $this->gerenciarSessaoService->cancelar($usuario, $id);

        return $this->noContent();
    }

    /**
     * @return array<string, mixed>
     */
    private function normalizarSessao(SessaoEditorVideo $sessao): array
    {
        $midiasGeradas = [];
        foreach ($sessao->midiasGeradasUuids as $uuid) {
            $item = $this->mediaItemRepository->buscarPorUuid($uuid);
            if (null !== $item) {
                $midiasGeradas[] = $this->mediaItemSerializer->normalizar($item);
            }
        }

        return [
            'id' => $sessao->id,
            'nome' => $sessao->nome,
            'status' => $sessao->status->value,
            'tamanhoBytes' => $sessao->tamanhoBytes,
            'tamanhoParteBytes' => RegrasEditorVideo::TAMANHO_PARTE_BYTES,
            'totalPartes' => $sessao->totalPartes(),
            'partesRecebidas' => $sessao->partesRecebidas,
            'mediaItemOrigemUuid' => $sessao->mediaItemOrigemUuid,
            'duracaoSegundos' => $sessao->duracaoSegundos,
            'largura' => $sessao->largura,
            'altura' => $sessao->altura,
            'temAudio' => $sessao->temAudio,
            'codecVideo' => $sessao->codecVideo,
            'progresso' => $sessao->progresso,
            'etapa' => $sessao->etapa,
            'clipeAtual' => $sessao->clipeAtual,
            'totalClipes' => $sessao->totalClipes,
            'midiasGeradas' => $midiasGeradas,
            'erro' => $sessao->erro,
        ];
    }
}
