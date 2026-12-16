<?php

declare(strict_types=1);

namespace App\Controller\EditorVideo;

use App\Controller\Common\DefaultController;
use App\DataObject\EditorVideo\EnviarSaidaProjetoBibliotecaDTO;
use App\DataObject\EditorVideo\ExportarEdicaoVideoDTO;
use App\DataObject\EditorVideo\IniciarDeItemMidiasEditorVideoDTO;
use App\DataObject\EditorVideo\IniciarDeMidiaEditorVideoDTO;
use App\DataObject\EditorVideo\IniciarEnvioEditorVideoDTO;
use App\DataObject\EditorVideo\RenomearProjetoVideoDTO;
use App\DataObject\EditorVideo\SalvarProjetoVideoDTO;
use App\DataObject\EditorVideo\SessaoEditorVideo;
use App\Domain\EditorVideo\RegrasEditorVideo;
use App\Entity\Usuario;
use App\Enum\FuncionalidadeSistema;
use App\Exception\EditorVideo\EditorVideoException;
use App\Repository\MediaItemRepository;
use App\Security\Attribute\RequerPermissao;
use App\Serializer\MediaItemSerializer;
use App\Serializer\ProjetoEditorVideoSerializer;
use App\Service\EditorVideo\GerenciarProjetosEditorVideoService;
use App\Service\EditorVideo\GerenciarSessaoEditorVideoService;
use App\Service\EditorVideo\SolicitarExportacaoVideoService;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\ResponseHeaderBag;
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
        private readonly GerenciarProjetosEditorVideoService $gerenciarProjetosService,
        private readonly MediaItemRepository $mediaItemRepository,
        private readonly MediaItemSerializer $mediaItemSerializer,
        private readonly ProjetoEditorVideoSerializer $projetoSerializer,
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

    #[Route('/sessoes/projeto-midias', name: 'iniciar_projeto_midias', methods: ['POST'])]
    public function iniciarDeItemProjetoMidias(#[CurrentUser] Usuario $usuario, #[MapRequestPayload] IniciarDeItemMidiasEditorVideoDTO $dto): Response
    {
        return $this->created($this->normalizarSessao($this->gerenciarSessaoService->iniciarDeItemProjetoMidias($usuario, $dto)));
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

    #[Route('/sessoes/{id}/salvar-projeto', name: 'salvar_projeto', methods: ['POST'])]
    public function salvarProjeto(#[CurrentUser] Usuario $usuario, string $id, #[MapRequestPayload] SalvarProjetoVideoDTO $dto): Response
    {
        $projeto = $this->gerenciarProjetosService->salvarRascunho($usuario, $id, $dto);

        return $this->success($this->projetoSerializer->normalizarDetalhe($projeto));
    }

    #[Route('/sessoes/{id}/exportar', name: 'exportar', methods: ['POST'])]
    public function exportar(#[CurrentUser] Usuario $usuario, string $id, #[MapRequestPayload] ExportarEdicaoVideoDTO $dto): Response
    {
        return $this->success(
            $this->normalizarSessao($this->solicitarExportacaoService->executar($usuario, $id, $dto)),
            Response::HTTP_ACCEPTED,
        );
    }

    #[Route('/sessoes/{id}/previa-cor', name: 'previa_cor', methods: ['GET'])]
    public function previaCor(#[CurrentUser] Usuario $usuario, string $id): Response
    {
        $resposta = new BinaryFileResponse($this->gerenciarSessaoService->caminhoPreviaCorPronta($usuario, $id));
        $resposta->setAutoEtag();
        $resposta->headers->set('Content-Type', 'video/mp4');
        $resposta->setContentDisposition(ResponseHeaderBag::DISPOSITION_INLINE, 'previa.mp4');

        return $resposta;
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

    #[Route('/projetos', name: 'projetos_listar', methods: ['GET'])]
    public function listarProjetos(#[CurrentUser] Usuario $usuario, Request $request): Response
    {
        $busca = $request->query->getString('busca');
        $projetos = $this->gerenciarProjetosService->listar($usuario, '' !== trim($busca) ? $busca : null);

        return $this->success($this->projetoSerializer->normalizarLista($projetos));
    }

    #[Route('/projetos/{uuid}/abrir', name: 'projetos_abrir', methods: ['POST'])]
    public function abrirProjeto(#[CurrentUser] Usuario $usuario, string $uuid): Response
    {
        $aberto = $this->gerenciarProjetosService->abrirSessaoDeProjeto($usuario, $uuid);

        return $this->created([
            'sessao' => $this->normalizarSessao($aberto['sessao']),
            'projeto' => $this->projetoSerializer->normalizarDetalhe($aberto['projeto']),
        ]);
    }

    #[Route('/projetos/{uuid}', name: 'projetos_renomear', methods: ['PATCH'])]
    public function renomearProjeto(#[CurrentUser] Usuario $usuario, string $uuid, #[MapRequestPayload] RenomearProjetoVideoDTO $dto): Response
    {
        $projeto = $this->gerenciarProjetosService->renomear($usuario, $uuid, $dto);

        return $this->success($this->projetoSerializer->normalizarResumo($projeto));
    }

    #[Route('/projetos/{uuid}', name: 'projetos_excluir', methods: ['DELETE'])]
    public function excluirProjeto(#[CurrentUser] Usuario $usuario, string $uuid): Response
    {
        $this->gerenciarProjetosService->excluir($usuario, $uuid);

        return $this->noContent();
    }

    #[Route('/projetos/{uuid}/stream-origem', name: 'projetos_stream_origem', methods: ['GET'])]
    public function streamOrigemProjeto(#[CurrentUser] Usuario $usuario, string $uuid): Response
    {
        $caminho = $this->gerenciarProjetosService->caminhoVideoOrigem($usuario, $uuid);
        $resposta = new BinaryFileResponse($caminho);
        $resposta->setAutoEtag();
        $resposta->headers->set('Content-Type', 'video/mp4');
        $resposta->setContentDisposition(ResponseHeaderBag::DISPOSITION_INLINE, 'origem.mp4');

        return $resposta;
    }

    #[Route('/projetos/{uuid}/saidas/{indice}/download', name: 'projetos_baixar_saida', requirements: ['indice' => '\d+'], methods: ['GET'])]
    public function baixarSaidaProjeto(#[CurrentUser] Usuario $usuario, string $uuid, int $indice): Response
    {
        $arquivo = $this->gerenciarProjetosService->caminhoArquivoSaida($usuario, $uuid, $indice);
        $resposta = new BinaryFileResponse($arquivo['caminho']);
        $resposta->headers->set('Content-Type', 'video/mp4');
        $resposta->setContentDisposition(ResponseHeaderBag::DISPOSITION_ATTACHMENT, $arquivo['nomeArquivo'], 'video_editado.mp4');

        return $resposta;
    }

    #[Route('/projetos/{uuid}/saidas/{indice}/enviar-biblioteca', name: 'projetos_enviar_biblioteca', requirements: ['indice' => '\d+'], methods: ['POST'])]
    public function enviarSaidaParaBiblioteca(
        #[CurrentUser] Usuario $usuario,
        string $uuid,
        int $indice,
        #[MapRequestPayload] EnviarSaidaProjetoBibliotecaDTO $dto = new EnviarSaidaProjetoBibliotecaDTO(),
    ): Response {
        $mediaItem = $this->gerenciarProjetosService->enviarSaidaParaBiblioteca($usuario, $uuid, $indice, $dto);

        return $this->created($this->mediaItemSerializer->normalizar($mediaItem));
    }

    #[Route('/projetos/{uuid}/miniatura', name: 'projetos_miniatura', methods: ['GET'])]
    public function miniaturaProjeto(#[CurrentUser] Usuario $usuario, string $uuid): Response
    {
        $caminho = $this->gerenciarProjetosService->caminhoMiniatura($usuario, $uuid);
        if (null === $caminho) {
            return new Response('', Response::HTTP_NOT_FOUND);
        }

        $resposta = new BinaryFileResponse($caminho);
        $resposta->setAutoEtag();
        $resposta->headers->set('Content-Type', 'image/jpeg');

        return $resposta;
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
            'projetoUuid' => $sessao->projetoUuid,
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
            'arquivosGerados' => $sessao->arquivosGerados,
            'erro' => $sessao->erro,
            'origemHdr' => $sessao->origemHdr,
            'previaCor' => $this->gerenciarSessaoService->estadoPreviaCor($sessao)->paraArray(),
        ];
    }
}
