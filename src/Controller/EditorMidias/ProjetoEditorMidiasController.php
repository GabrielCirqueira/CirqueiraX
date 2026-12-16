<?php

declare(strict_types=1);

namespace App\Controller\EditorMidias;

use App\Controller\Common\DefaultController;
use App\DataObject\EditorMidias\ArquivoProjetoMidiasDTO;
use App\DataObject\EditorMidias\ConcluirItemProjetoMidiasDTO;
use App\DataObject\EditorMidias\CriarProjetoMidiasDTO;
use App\DataObject\EditorMidias\IniciarItemProjetoMidiasDTO;
use App\DataObject\EditorMidias\ProjetoMidiasComItensDTO;
use App\DataObject\EditorMidias\RenomearProjetoMidiasDTO;
use App\DataObject\EditorMidias\SalvarEstadoProjetoMidiasDTO;
use App\Entity\Usuario;
use App\Exception\EditorMidias\ProjetoEditorMidiasException;
use App\Serializer\ProjetoEditorMidiasSerializer;
use App\Service\EditorMidias\ConsultarProjetosMidiasService;
use App\Service\EditorMidias\GerenciarItensProjetoMidiasService;
use App\Service\EditorMidias\GerenciarProjetoMidiasService;
use DateTimeInterface;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\ResponseHeaderBag;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/v1/editor-midias/projetos', name: 'api_editor_midias_projetos_')]
final class ProjetoEditorMidiasController extends DefaultController
{
    private const int LIMITE_PADRAO_LISTA = 50;
    private const int LIMITE_MAXIMO_LISTA = 100;
    private const string NOME_ARQUIVO_ASCII_PADRAO = 'midia';

    public function __construct(
        private readonly ConsultarProjetosMidiasService $consultarService,
        private readonly GerenciarProjetoMidiasService $gerenciarService,
        private readonly GerenciarItensProjetoMidiasService $itensService,
        private readonly ProjetoEditorMidiasSerializer $serializer,
    ) {}

    #[Route('', name: 'listar', methods: ['GET'])]
    public function listar(#[CurrentUser] Usuario $usuario, Request $request): Response
    {
        $pagina = max(1, $request->query->getInt('pagina', 1));
        $limite = min(self::LIMITE_MAXIMO_LISTA, max(1, $request->query->getInt('limite', self::LIMITE_PADRAO_LISTA)));
        $lista = $this->consultarService->listarDoUsuario($usuario, $pagina, $limite);

        return $this->paginated(
            $this->serializer->normalizarLista($lista),
            $this->consultarService->contarDoUsuario($usuario),
            $pagina,
            $limite,
        );
    }

    #[Route('', name: 'criar', methods: ['POST'])]
    public function criar(#[CurrentUser] Usuario $usuario, #[MapRequestPayload] CriarProjetoMidiasDTO $dto): Response
    {
        $projeto = $this->gerenciarService->criar($usuario, $dto);

        return $this->created($this->serializer->normalizarDetalhe(new ProjetoMidiasComItensDTO($projeto, [])));
    }

    #[Route('/{uuid}', name: 'detalhar', methods: ['GET'])]
    public function detalhar(#[CurrentUser] Usuario $usuario, string $uuid): Response
    {
        return $this->success($this->serializer->normalizarDetalhe($this->consultarService->obterComItens($usuario, $uuid)));
    }

    #[Route('/{uuid}/titulo', name: 'renomear', methods: ['PATCH'])]
    public function renomear(#[CurrentUser] Usuario $usuario, string $uuid, #[MapRequestPayload] RenomearProjetoMidiasDTO $dto): Response
    {
        $this->gerenciarService->renomear($usuario, $uuid, $dto);

        return $this->success($this->serializer->normalizarResumo($this->consultarService->obterComItens($usuario, $uuid)));
    }

    #[Route('/{uuid}', name: 'apagar', methods: ['DELETE'])]
    public function apagar(#[CurrentUser] Usuario $usuario, string $uuid): Response
    {
        $this->gerenciarService->apagar($usuario, $uuid);

        return $this->noContent();
    }

    #[Route('/{uuid}/estado', name: 'salvar_estado', methods: ['PUT'])]
    public function salvarEstado(#[CurrentUser] Usuario $usuario, string $uuid, #[MapRequestPayload] SalvarEstadoProjetoMidiasDTO $dto): Response
    {
        $projeto = $this->gerenciarService->salvarEstado($usuario, $uuid, $dto);

        return $this->success(['atualizadoEm' => $projeto->atualizadoEm()->format(DateTimeInterface::ATOM)]);
    }

    #[Route('/{uuid}/itens', name: 'iniciar_item', methods: ['POST'])]
    public function iniciarItem(#[CurrentUser] Usuario $usuario, string $uuid, #[MapRequestPayload] IniciarItemProjetoMidiasDTO $dto): Response
    {
        $item = $this->itensService->iniciar($usuario, $uuid, $dto);

        return $this->created([
            ...$this->serializer->normalizarItem($item),
            'tamanhoParteBytes' => GerenciarItensProjetoMidiasService::TAMANHO_PARTE_BYTES,
            'totalPartes' => (int) ceil($item->tamanhoBytes() / GerenciarItensProjetoMidiasService::TAMANHO_PARTE_BYTES),
        ]);
    }

    #[Route('/{uuid}/itens/{itemUuid}/partes/{indice}', name: 'receber_parte', requirements: ['indice' => '\d+'], methods: ['PUT'])]
    public function receberParte(#[CurrentUser] Usuario $usuario, Request $request, string $uuid, string $itemUuid, int $indice): Response
    {
        $conteudo = $request->getContent(true);
        if (!is_resource($conteudo)) {
            throw ProjetoEditorMidiasException::parteInvalida();
        }

        $this->itensService->receberParte($usuario, $uuid, $itemUuid, $indice, $conteudo);

        return $this->success(['indice' => $indice]);
    }

    #[Route('/{uuid}/itens/{itemUuid}/concluir', name: 'concluir_item', methods: ['POST'])]
    public function concluirItem(#[CurrentUser] Usuario $usuario, string $uuid, string $itemUuid, #[MapRequestPayload] ConcluirItemProjetoMidiasDTO $dto): Response
    {
        return $this->success($this->serializer->normalizarItem($this->itensService->concluir($usuario, $uuid, $itemUuid, $dto)));
    }

    #[Route('/{uuid}/itens/{itemUuid}', name: 'remover_item', methods: ['DELETE'])]
    public function removerItem(#[CurrentUser] Usuario $usuario, string $uuid, string $itemUuid): Response
    {
        $this->itensService->remover($usuario, $uuid, $itemUuid);

        return $this->noContent();
    }

    #[Route('/{uuid}/itens/{itemUuid}/arquivo', name: 'arquivo_item', methods: ['GET'])]
    public function arquivoItem(#[CurrentUser] Usuario $usuario, Request $request, string $uuid, string $itemUuid): Response
    {
        $somenteOriginal = 'original' === $request->query->get('versao');

        return $this->responderArquivo($this->consultarService->arquivoDoItem($usuario, $uuid, $itemUuid, $somenteOriginal));
    }

    #[Route('/{uuid}/itens/{itemUuid}/editado', name: 'salvar_editado', methods: ['POST'])]
    public function salvarEditado(#[CurrentUser] Usuario $usuario, Request $request, string $uuid, string $itemUuid): Response
    {
        $arquivo = $request->files->get('arquivo');
        if (null === $arquivo) {
            throw ProjetoEditorMidiasException::arquivoImagemInvalido();
        }

        return $this->success($this->serializer->normalizarItem($this->itensService->salvarEditado($usuario, $uuid, $itemUuid, $arquivo)));
    }

    #[Route('/{uuid}/itens/{itemUuid}/editado', name: 'remover_editado', methods: ['DELETE'])]
    public function removerEditado(#[CurrentUser] Usuario $usuario, string $uuid, string $itemUuid): Response
    {
        return $this->success($this->serializer->normalizarItem($this->itensService->removerEditado($usuario, $uuid, $itemUuid)));
    }

    #[Route('/{uuid}/itens/{itemUuid}/miniatura', name: 'salvar_miniatura', methods: ['POST'])]
    public function salvarMiniatura(#[CurrentUser] Usuario $usuario, Request $request, string $uuid, string $itemUuid): Response
    {
        $arquivo = $request->files->get('arquivo');
        if (null === $arquivo) {
            throw ProjetoEditorMidiasException::arquivoImagemInvalido();
        }

        return $this->success($this->serializer->normalizarItem($this->itensService->salvarMiniatura($usuario, $uuid, $itemUuid, $arquivo)));
    }

    #[Route('/{uuid}/itens/{itemUuid}/miniatura', name: 'miniatura_item', methods: ['GET'])]
    public function miniaturaItem(#[CurrentUser] Usuario $usuario, string $uuid, string $itemUuid): Response
    {
        return $this->responderArquivo($this->consultarService->miniaturaDoItem($usuario, $uuid, $itemUuid));
    }

    private function responderArquivo(ArquivoProjetoMidiasDTO $arquivo): BinaryFileResponse
    {
        $resposta = new BinaryFileResponse($arquivo->caminhoFisico);
        $resposta->setAutoEtag();
        $resposta->headers->set('Content-Type', $arquivo->mimeType);
        $resposta->headers->set('X-Content-Type-Options', 'nosniff');
        $resposta->setContentDisposition(
            ResponseHeaderBag::DISPOSITION_INLINE,
            $arquivo->nomeArquivo,
            self::NOME_ARQUIVO_ASCII_PADRAO,
        );

        return $resposta;
    }
}
