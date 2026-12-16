<?php

declare(strict_types=1);

namespace App\Service\EditorMidias;

use App\DataObject\EditorMidias\ArquivoProjetoMidiasDTO;
use App\DataObject\EditorMidias\ProjetoMidiasComItensDTO;
use App\Entity\ItemProjetoEditorMidias;
use App\Entity\ProjetoEditorMidias;
use App\Entity\Usuario;
use App\Exception\EditorMidias\ProjetoEditorMidiasException;
use App\Interface\ArmazenamentoProjetoMidiasInterface;
use App\Repository\ItemProjetoEditorMidiasRepository;
use App\Repository\ProjetoEditorMidiasRepository;

final readonly class ConsultarProjetosMidiasService
{
    private const string MIME_GENERICO = 'application/octet-stream';

    public function __construct(
        private ProjetoEditorMidiasRepository $projetoRepository,
        private ItemProjetoEditorMidiasRepository $itemRepository,
        private ArmazenamentoProjetoMidiasInterface $armazenamento,
        private VerificarAcessoEditorMidiasService $acesso,
    ) {}

    /**
     * @return list<ProjetoMidiasComItensDTO>
     */
    public function listarDoUsuario(Usuario $usuario, int $pagina, int $limite): array
    {
        $this->acesso->exigir($usuario);
        $projetos = $this->projetoRepository->listarDoUsuario($usuario, $pagina, $limite);
        $itensPorProjeto = [];
        foreach ($this->itemRepository->listarDosProjetos($projetos) as $item) {
            $itensPorProjeto[$item->projeto()->uuidTexto()][] = $item;
        }

        return array_map(
            static fn (ProjetoEditorMidias $projeto): ProjetoMidiasComItensDTO => new ProjetoMidiasComItensDTO(
                $projeto,
                $itensPorProjeto[$projeto->uuidTexto()] ?? [],
            ),
            $projetos,
        );
    }

    public function contarDoUsuario(Usuario $usuario): int
    {
        return $this->projetoRepository->contarDoUsuario($usuario);
    }

    public function obterComItens(Usuario $usuario, string $uuid): ProjetoMidiasComItensDTO
    {
        $projeto = $this->obterProjeto($usuario, $uuid);

        return new ProjetoMidiasComItensDTO($projeto, $this->itemRepository->listarDoProjeto($projeto));
    }

    public function obterProjeto(Usuario $usuario, string $uuid): ProjetoEditorMidias
    {
        $this->acesso->exigir($usuario);
        $projeto = $this->projetoRepository->buscarDoUsuario($uuid, $usuario);
        if (null === $projeto) {
            throw ProjetoEditorMidiasException::projetoNaoEncontrado();
        }

        return $projeto;
    }

    public function obterItem(Usuario $usuario, string $uuid, string $itemUuid): ItemProjetoEditorMidias
    {
        $projeto = $this->obterProjeto($usuario, $uuid);
        $item = $this->itemRepository->buscarDoProjeto($projeto, $itemUuid);
        if (null === $item) {
            throw ProjetoEditorMidiasException::itemNaoEncontrado();
        }

        return $item;
    }

    public function arquivoDoItem(Usuario $usuario, string $uuid, string $itemUuid, bool $somenteOriginal): ArquivoProjetoMidiasDTO
    {
        $item = $this->obterItem($usuario, $uuid, $itemUuid);
        if (!$item->isPronto()) {
            throw ProjetoEditorMidiasException::arquivoNaoEncontrado();
        }

        $usuarioId = (int) $usuario->getId();
        $usaEditado = $item->isPossuiEditado() && !$somenteOriginal;
        $caminho = $usaEditado
            ? $this->armazenamento->caminhoEditado($usuarioId, $uuid, $itemUuid)
            : $this->armazenamento->caminhoOriginal($usuarioId, $uuid, $itemUuid);

        return new ArquivoProjetoMidiasDTO($caminho, $this->mimeSeguro($item, $caminho, $usaEditado), $item->nome());
    }

    public function miniaturaDoItem(Usuario $usuario, string $uuid, string $itemUuid): ArquivoProjetoMidiasDTO
    {
        $item = $this->obterItem($usuario, $uuid, $itemUuid);
        if (!$item->isPossuiMiniatura()) {
            throw ProjetoEditorMidiasException::arquivoNaoEncontrado();
        }

        $caminho = $this->armazenamento->caminhoMiniatura((int) $usuario->getId(), $uuid, $itemUuid);
        $mime = mime_content_type($caminho);

        return new ArquivoProjetoMidiasDTO($caminho, false === $mime ? 'image/jpeg' : $mime, 'miniatura');
    }

    private function mimeSeguro(ItemProjetoEditorMidias $item, string $caminho, bool $usaEditado): string
    {
        if ($usaEditado) {
            $detectado = mime_content_type($caminho);

            return false === $detectado ? self::MIME_GENERICO : $detectado;
        }

        $prefixo = $item->isVideo() ? 'video/' : 'image/';

        return str_starts_with($item->tipoMime(), $prefixo) ? $item->tipoMime() : self::MIME_GENERICO;
    }
}
