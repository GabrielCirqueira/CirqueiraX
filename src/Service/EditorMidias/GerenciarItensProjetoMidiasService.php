<?php

declare(strict_types=1);

namespace App\Service\EditorMidias;

use App\DataObject\EditorMidias\ConcluirItemProjetoMidiasDTO;
use App\DataObject\EditorMidias\IniciarItemProjetoMidiasDTO;
use App\Entity\ItemProjetoEditorMidias;
use App\Entity\Usuario;
use App\Enum\TipoItemProjetoMidias;
use App\Exception\EditorMidias\ProjetoEditorMidiasException;
use App\Interface\ArmazenamentoProjetoMidiasInterface;
use App\Repository\ItemProjetoEditorMidiasRepository;
use App\Repository\ProjetoEditorMidiasRepository;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\Uid\Uuid;

final readonly class GerenciarItensProjetoMidiasService
{
    public const int TAMANHO_PARTE_BYTES = 8_388_608;
    public const int LIMITE_ITENS_PROJETO = 1500;
    private const int TAMANHO_MAXIMO_IMAGEM_BYTES = 536_870_912;
    private const int TAMANHO_MAXIMO_VIDEO_BYTES = 4_294_967_296;
    private const int RESERVA_DISCO_BYTES = 2_147_483_648;
    private const string MIME_GENERICO = 'application/octet-stream';

    public function __construct(
        private ItemProjetoEditorMidiasRepository $itemRepository,
        private ProjetoEditorMidiasRepository $projetoRepository,
        private ArmazenamentoProjetoMidiasInterface $armazenamento,
        private ConsultarProjetosMidiasService $consultarService,
    ) {}

    public function iniciar(Usuario $usuario, string $projetoUuid, IniciarItemProjetoMidiasDTO $dto): ItemProjetoEditorMidias
    {
        $projeto = $this->consultarService->obterProjeto($usuario, $projetoUuid);
        $existente = $this->itemRepository->buscarDoProjeto($projeto, $dto->uuid);
        if (null !== $existente) {
            return $existente;
        }
        if ($this->itemRepository->existeUuid($dto->uuid)) {
            throw ProjetoEditorMidiasException::itemJaExiste();
        }
        if ($this->itemRepository->contarDoProjeto($projeto) >= self::LIMITE_ITENS_PROJETO) {
            throw ProjetoEditorMidiasException::limiteDeItens(self::LIMITE_ITENS_PROJETO);
        }

        $limite = $dto->tipo->isVideo() ? self::TAMANHO_MAXIMO_VIDEO_BYTES : self::TAMANHO_MAXIMO_IMAGEM_BYTES;
        if ($dto->tamanhoBytes > $limite) {
            throw ProjetoEditorMidiasException::arquivoGrandeDemais();
        }
        if ($this->armazenamento->espacoLivreBytes() < $dto->tamanhoBytes + self::RESERVA_DISCO_BYTES) {
            throw ProjetoEditorMidiasException::semEspaco();
        }

        $item = new ItemProjetoEditorMidias(
            Uuid::fromString($dto->uuid),
            $projeto,
            $dto->tipo,
            $dto->nome,
            '' === trim($dto->tipoMime) ? self::MIME_GENERICO : $dto->tipoMime,
            $dto->tamanhoBytes,
            $this->itemRepository->proximaOrdem($projeto),
            $dto->modificadoEmMs,
        );
        $this->itemRepository->salvar($item);
        $this->tocarProjeto($item);

        return $item;
    }

    /**
     * @param resource $conteudo
     */
    public function receberParte(Usuario $usuario, string $projetoUuid, string $itemUuid, int $indice, $conteudo): void
    {
        $item = $this->consultarService->obterItem($usuario, $projetoUuid, $itemUuid);
        if ($item->isPronto()) {
            return;
        }

        $this->armazenamento->receberParte(
            (int) $usuario->getId(),
            $projetoUuid,
            $itemUuid,
            $indice,
            self::TAMANHO_PARTE_BYTES,
            $item->tamanhoBytes(),
            $conteudo,
        );
    }

    public function concluir(Usuario $usuario, string $projetoUuid, string $itemUuid, ConcluirItemProjetoMidiasDTO $dto): ItemProjetoEditorMidias
    {
        $item = $this->consultarService->obterItem($usuario, $projetoUuid, $itemUuid);
        if ($item->isPronto()) {
            return $item;
        }

        $usuarioId = (int) $usuario->getId();
        $totalEsperado = (int) ceil($item->tamanhoBytes() / self::TAMANHO_PARTE_BYTES);
        $recebidas = $this->armazenamento->totalPartesRecebidas($usuarioId, $projetoUuid, $itemUuid);
        $tamanho = $this->armazenamento->tamanhoDoOriginal($usuarioId, $projetoUuid, $itemUuid);
        if ($recebidas < $totalEsperado || $tamanho !== $item->tamanhoBytes()) {
            throw ProjetoEditorMidiasException::envioIncompleto();
        }

        $item->concluirEnvio()->definirDuracao($dto->duracaoSegundos);
        $this->itemRepository->salvar($item);
        $this->tocarProjeto($item);

        return $item;
    }

    public function remover(Usuario $usuario, string $projetoUuid, string $itemUuid): void
    {
        $item = $this->consultarService->obterItem($usuario, $projetoUuid, $itemUuid);
        $this->armazenamento->removerItem((int) $usuario->getId(), $projetoUuid, $itemUuid);
        $projeto = $item->projeto();
        $this->itemRepository->remover($item);
        $projeto->tocar();
        $this->projetoRepository->salvar($projeto);
    }

    public function salvarEditado(Usuario $usuario, string $projetoUuid, string $itemUuid, UploadedFile $arquivo): ItemProjetoEditorMidias
    {
        $item = $this->consultarService->obterItem($usuario, $projetoUuid, $itemUuid);
        if (!$item->tipo()->isImagem() || !$item->isPronto()) {
            throw ProjetoEditorMidiasException::tipoNaoSuportado();
        }

        $this->armazenamento->salvarEditado((int) $usuario->getId(), $projetoUuid, $itemUuid, $arquivo);
        $item->marcarEditado(true);
        $this->itemRepository->salvar($item);
        $this->tocarProjeto($item);

        return $item;
    }

    public function removerEditado(Usuario $usuario, string $projetoUuid, string $itemUuid): ItemProjetoEditorMidias
    {
        $item = $this->consultarService->obterItem($usuario, $projetoUuid, $itemUuid);
        $this->armazenamento->removerEditado((int) $usuario->getId(), $projetoUuid, $itemUuid);
        $item->marcarEditado(false);
        $this->itemRepository->salvar($item);
        $this->tocarProjeto($item);

        return $item;
    }

    public function salvarMiniatura(Usuario $usuario, string $projetoUuid, string $itemUuid, UploadedFile $arquivo): ItemProjetoEditorMidias
    {
        $item = $this->consultarService->obterItem($usuario, $projetoUuid, $itemUuid);
        $this->armazenamento->salvarMiniatura((int) $usuario->getId(), $projetoUuid, $itemUuid, $arquivo);
        $item->marcarMiniatura(true);
        $this->itemRepository->salvar($item);

        return $item;
    }

    public function tipoDoItem(Usuario $usuario, string $projetoUuid, string $itemUuid): TipoItemProjetoMidias
    {
        return $this->consultarService->obterItem($usuario, $projetoUuid, $itemUuid)->tipo();
    }

    private function tocarProjeto(ItemProjetoEditorMidias $item): void
    {
        $projeto = $item->projeto();
        $projeto->tocar();
        $this->projetoRepository->salvar($projeto);
    }
}
