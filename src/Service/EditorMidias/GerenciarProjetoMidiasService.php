<?php

declare(strict_types=1);

namespace App\Service\EditorMidias;

use App\DataObject\EditorMidias\CriarProjetoMidiasDTO;
use App\DataObject\EditorMidias\RenomearProjetoMidiasDTO;
use App\DataObject\EditorMidias\SalvarEstadoProjetoMidiasDTO;
use App\Entity\ProjetoEditorMidias;
use App\Entity\Usuario;
use App\Exception\EditorMidias\ProjetoEditorMidiasException;
use App\Interface\ArmazenamentoProjetoMidiasInterface;
use App\Repository\ItemProjetoEditorMidiasRepository;
use App\Repository\ProjetoEditorMidiasRepository;

final readonly class GerenciarProjetoMidiasService
{
    private const string TITULO_PADRAO = 'Novo projeto';
    private const int TAMANHO_MAXIMO_ESTADO_ITEM = 65536;

    public function __construct(
        private ProjetoEditorMidiasRepository $projetoRepository,
        private ItemProjetoEditorMidiasRepository $itemRepository,
        private ArmazenamentoProjetoMidiasInterface $armazenamento,
        private ConsultarProjetosMidiasService $consultarService,
        private VerificarAcessoEditorMidiasService $acesso,
    ) {}

    public function criar(Usuario $usuario, CriarProjetoMidiasDTO $dto): ProjetoEditorMidias
    {
        $this->acesso->exigir($usuario);
        $titulo = null === $dto->titulo || '' === trim($dto->titulo) ? self::TITULO_PADRAO : $dto->titulo;
        $projeto = new ProjetoEditorMidias($usuario, $titulo);
        $this->projetoRepository->salvar($projeto);

        return $projeto;
    }

    public function renomear(Usuario $usuario, string $uuid, RenomearProjetoMidiasDTO $dto): ProjetoEditorMidias
    {
        $projeto = $this->consultarService->obterProjeto($usuario, $uuid);
        $projeto->renomear($dto->titulo);
        $this->projetoRepository->salvar($projeto);

        return $projeto;
    }

    public function apagar(Usuario $usuario, string $uuid): void
    {
        $projeto = $this->consultarService->obterProjeto($usuario, $uuid);
        $this->armazenamento->removerProjeto((int) $usuario->getId(), $projeto->uuidTexto());
        $this->projetoRepository->remover($projeto);
    }

    public function salvarEstado(Usuario $usuario, string $uuid, SalvarEstadoProjetoMidiasDTO $dto): ProjetoEditorMidias
    {
        $projeto = $this->consultarService->obterProjeto($usuario, $uuid);
        $itens = $this->itemRepository->listarPorUuids($projeto, array_map(strval(...), array_keys($dto->itens)));
        foreach ($itens as $item) {
            $estado = $dto->itens[$item->uuidTexto()] ?? null;
            if (!is_array($estado)) {
                continue;
            }
            if (strlen((string) json_encode($estado)) > self::TAMANHO_MAXIMO_ESTADO_ITEM) {
                throw ProjetoEditorMidiasException::estadoInvalido();
            }
            $item->atualizarEstado($estado);
        }

        $projeto->tocar();
        $this->projetoRepository->salvar($projeto, false);
        $this->itemRepository->persistirTodos();

        return $projeto;
    }
}
