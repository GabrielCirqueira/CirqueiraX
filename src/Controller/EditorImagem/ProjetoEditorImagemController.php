<?php

declare(strict_types=1);

namespace App\Controller\EditorImagem;

use App\Controller\Common\DefaultController;
use App\DataObject\EditorImagem\ArquivoProjetoImagemDTO;
use App\DataObject\EditorImagem\FiltroProjetosImagemDTO;
use App\DataObject\EditorImagem\RenomearProjetoImagemDTO;
use App\DataObject\EditorImagem\SalvarProjetoImagemDTO;
use App\Entity\Usuario;
use App\Enum\FuncionalidadeSistema;
use App\Security\Attribute\RequerPermissao;
use App\Serializer\ProjetoEditorImagemSerializer;
use App\Service\EditorImagem\ConsultarProjetosImagemService;
use App\Service\EditorImagem\GerenciarProjetoImagemService;
use App\Service\EditorImagem\SalvarProjetoImagemService;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\ResponseHeaderBag;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/v1/editor-imagem/projetos', name: 'api_editor_imagem_projetos_')]
#[RequerPermissao(FuncionalidadeSistema::EditorImagem)]
final class ProjetoEditorImagemController extends DefaultController
{
    private const string NOME_ARQUIVO_ASCII_PADRAO = 'imagem.png';

    public function __construct(
        private readonly ConsultarProjetosImagemService $consultarProjetosService,
        private readonly SalvarProjetoImagemService $salvarProjetoService,
        private readonly GerenciarProjetoImagemService $gerenciarProjetoService,
        private readonly ProjetoEditorImagemSerializer $projetoSerializer,
    ) {}

    #[Route('', name: 'listar', methods: ['GET'])]
    public function listar(
        #[CurrentUser] Usuario $usuario,
        #[MapQueryString] FiltroProjetosImagemDTO $filtro = new FiltroProjetosImagemDTO(),
    ): Response {
        $pagina = $this->consultarProjetosService->listarDoUsuario($usuario, $filtro);

        return $this->paginated(
            $this->projetoSerializer->normalizarLista($pagina->projetos()),
            $pagina->total(),
            $filtro->pagina(),
            $filtro->limite(),
        );
    }

    #[Route('', name: 'criar', methods: ['POST'])]
    public function criar(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $projeto = $this->salvarProjetoService->criar(
            SalvarProjetoImagemDTO::fromRequest($request),
            $usuario,
        );

        return $this->created($this->projetoSerializer->normalizarDetalhe($projeto));
    }

    #[Route('/{uuid}', name: 'detalhar', methods: ['GET'])]
    public function detalhar(string $uuid, #[CurrentUser] Usuario $usuario): Response
    {
        $projeto = $this->consultarProjetosService->obterDoUsuario($uuid, $usuario);

        return $this->success($this->projetoSerializer->normalizarDetalhe($projeto));
    }

    #[Route('/{uuid}', name: 'atualizar', methods: ['POST'])]
    public function atualizar(string $uuid, Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $projeto = $this->salvarProjetoService->atualizar(
            $uuid,
            SalvarProjetoImagemDTO::fromRequest($request),
            $usuario,
        );

        return $this->success($this->projetoSerializer->normalizarDetalhe($projeto));
    }

    #[Route('/{uuid}/titulo', name: 'renomear', methods: ['PATCH'])]
    public function renomear(
        string $uuid,
        #[CurrentUser] Usuario $usuario,
        #[MapRequestPayload] RenomearProjetoImagemDTO $dto,
    ): Response {
        $projeto = $this->gerenciarProjetoService->renomear($uuid, $dto, $usuario);

        return $this->success($this->projetoSerializer->normalizarResumo($projeto));
    }

    #[Route('/{uuid}/duplicar', name: 'duplicar', methods: ['POST'])]
    public function duplicar(string $uuid, #[CurrentUser] Usuario $usuario): Response
    {
        $copia = $this->gerenciarProjetoService->duplicar($uuid, $usuario);

        return $this->created($this->projetoSerializer->normalizarResumo($copia));
    }

    #[Route('/{uuid}', name: 'apagar', methods: ['DELETE'])]
    public function apagar(string $uuid, #[CurrentUser] Usuario $usuario): Response
    {
        $this->gerenciarProjetoService->apagar($uuid, $usuario);

        return $this->noContent();
    }

    #[Route('/{uuid}/miniatura', name: 'miniatura', methods: ['GET'])]
    public function miniatura(string $uuid, #[CurrentUser] Usuario $usuario): Response
    {
        return $this->responderArquivo(
            $this->consultarProjetosService->obterArquivoMiniatura($uuid, $usuario),
        );
    }

    #[Route('/{uuid}/base', name: 'base', methods: ['GET'])]
    public function imagemBase(string $uuid, #[CurrentUser] Usuario $usuario): Response
    {
        return $this->responderArquivo(
            $this->consultarProjetosService->obterArquivoBase($uuid, $usuario),
        );
    }

    #[Route('/{uuid}/camadas/{imagemId}', name: 'camada', methods: ['GET'])]
    public function imagemCamada(string $uuid, string $imagemId, #[CurrentUser] Usuario $usuario): Response
    {
        return $this->responderArquivo(
            $this->consultarProjetosService->obterArquivoCamada($uuid, $imagemId, $usuario),
        );
    }

    private function responderArquivo(ArquivoProjetoImagemDTO $arquivo): BinaryFileResponse
    {
        $resposta = new BinaryFileResponse($arquivo->caminhoFisico());
        $resposta->setAutoEtag();
        $resposta->headers->set('Content-Type', $arquivo->mimeType());
        $resposta->setContentDisposition(
            ResponseHeaderBag::DISPOSITION_INLINE,
            $arquivo->nomeArquivo(),
            self::NOME_ARQUIVO_ASCII_PADRAO,
        );

        return $resposta;
    }
}
