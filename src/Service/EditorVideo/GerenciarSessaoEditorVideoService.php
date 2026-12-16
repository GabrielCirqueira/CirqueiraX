<?php

declare(strict_types=1);

namespace App\Service\EditorVideo;

use App\DataObject\EditorVideo\EstadoPreviaCorVideoDTO;
use App\DataObject\EditorVideo\IniciarDeItemMidiasEditorVideoDTO;
use App\DataObject\EditorVideo\IniciarDeMidiaEditorVideoDTO;
use App\DataObject\EditorVideo\IniciarEnvioEditorVideoDTO;
use App\DataObject\EditorVideo\SessaoEditorVideo;
use App\Domain\EditorVideo\RegrasEditorVideo;
use App\Entity\Usuario;
use App\Exception\EditorVideo\EditorVideoException;
use App\Interface\ArmazemEditorVideoInterface;
use App\Interface\ArmazenamentoInterface;
use App\Interface\ArmazenamentoProjetoMidiasInterface;
use App\Interface\RenderizadorVideoInterface;
use App\Repository\MediaItemRepository;
use App\Service\EditorMidias\ConsultarProjetosMidiasService;
use App\Support\MetadataKeys;

final readonly class GerenciarSessaoEditorVideoService
{
    private const string MIME_VIDEO_PADRAO = 'video/mp4';

    public function __construct(
        private ArmazemEditorVideoInterface $armazem,
        private RenderizadorVideoInterface $renderizador,
        private MediaItemRepository $mediaItemRepository,
        private ArmazenamentoInterface $armazenamento,
        private GerarPreviaCorVideoService $gerarPreviaCor,
        private ConsultarProjetosMidiasService $consultarProjetosMidias,
        private ArmazenamentoProjetoMidiasInterface $armazenamentoProjetoMidias,
    ) {
    }

    public function iniciarEnvio(Usuario $usuario, IniciarEnvioEditorVideoDTO $dto): SessaoEditorVideo
    {
        if (!RegrasEditorVideo::mimeOuNomePermitido($dto->tipoMime, $dto->nome)) {
            throw EditorVideoException::tipoNaoPermitido();
        }
        if ($dto->tamanhoBytes <= 0) {
            throw EditorVideoException::arquivoVazio();
        }
        if ($dto->tamanhoBytes > RegrasEditorVideo::LIMITE_ARQUIVO_BYTES) {
            throw EditorVideoException::arquivoGrandeDemais();
        }

        $this->armazem->limparAbandonadas();
        if ($this->armazem->espacoLivreBytes() < $dto->tamanhoBytes + RegrasEditorVideo::FOLGA_DISCO_BYTES) {
            throw EditorVideoException::semEspacoEmDisco();
        }

        return $this->armazem->criarEnvio($usuario, $dto->nome, $dto->tamanhoBytes, strtolower($dto->tipoMime), $dto->modificadoEmMs);
    }

    public function iniciarDeMidia(Usuario $usuario, IniciarDeMidiaEditorVideoDTO $dto): SessaoEditorVideo
    {
        $mediaItem = $this->mediaItemRepository->buscarDoUsuario($dto->mediaItemUuid, $usuario);
        if (null === $mediaItem) {
            throw EditorVideoException::midiaOrigemInvalida();
        }

        $caminhoLocal = $mediaItem->caminhoLocal();
        if (null === $caminhoLocal || !$this->armazenamento->existe($caminhoLocal)) {
            throw EditorVideoException::midiaOrigemInvalida();
        }

        $mime = (string) ($mediaItem->metadata()[MetadataKeys::MIME_TYPE] ?? self::MIME_VIDEO_PADRAO);
        if (!RegrasEditorVideo::mimeOuNomePermitido($mime, $caminhoLocal)) {
            throw EditorVideoException::midiaOrigemInvalida();
        }

        $this->armazem->limparAbandonadas();
        $metadata = $this->renderizador->inspecionar($caminhoLocal);
        $nome = (string) ($mediaItem->metadata()[MetadataKeys::NOME_ORIGINAL] ?? basename($caminhoLocal));
        $tamanhoBytes = (int) ($mediaItem->metadata()[MetadataKeys::TAMANHO_BYTES] ?? 0);

        $sessao = $this->armazem->criarDeMidia(
            $usuario,
            $dto->mediaItemUuid,
            $caminhoLocal,
            $nome,
            max(1, $tamanhoBytes),
            strtolower($mime),
        );
        $sessao->registrarInspecao($metadata);
        $this->armazem->salvar($sessao);
        $this->gerarPreviaCor->agendarSeNecessario($sessao);

        return $sessao;
    }

    public function iniciarDeItemProjetoMidias(Usuario $usuario, IniciarDeItemMidiasEditorVideoDTO $dto): SessaoEditorVideo
    {
        $item = $this->consultarProjetosMidias->obterItem($usuario, $dto->projetoUuid, $dto->itemUuid);
        if (!$item->isVideo() || !$item->isPronto()) {
            throw EditorVideoException::midiaOrigemInvalida();
        }

        $caminho = $this->armazenamentoProjetoMidias->caminhoOriginal((int) $usuario->getId(), $dto->projetoUuid, $dto->itemUuid);
        if (!RegrasEditorVideo::mimeOuNomePermitido($item->tipoMime(), $item->nome())) {
            throw EditorVideoException::tipoNaoPermitido();
        }

        $this->armazem->limparAbandonadas();
        $metadata = $this->renderizador->inspecionar($caminho);
        $mime = '' === $item->tipoMime() ? self::MIME_VIDEO_PADRAO : strtolower($item->tipoMime());
        $sessao = $this->armazem->criarDeArquivoExterno($usuario, $caminho, $item->nome(), max(1, $item->tamanhoBytes()), $mime);
        $sessao->registrarInspecao($metadata);
        $this->armazem->salvar($sessao);

        return $sessao;
    }

    /**
     * @param resource $conteudo
     */
    public function receberParte(Usuario $usuario, string $id, int $indice, $conteudo): SessaoEditorVideo
    {
        $sessao = $this->armazem->buscar($usuario, $id);
        if (!$sessao->status->isRecebendo()) {
            throw EditorVideoException::sessaoNaoRecebePartes();
        }
        if ($indice < 0 || $indice >= $sessao->totalPartes()) {
            throw EditorVideoException::parteInvalida();
        }

        $gravados = $this->armazem->gravarParte($sessao, $indice, $conteudo);
        if ($gravados !== RegrasEditorVideo::tamanhoDaParte($indice, $sessao->tamanhoBytes)) {
            throw EditorVideoException::parteInvalida();
        }

        $sessao->registrarParte($indice);
        $this->armazem->salvar($sessao);

        return $sessao;
    }

    public function concluirEnvio(Usuario $usuario, string $id): SessaoEditorVideo
    {
        $sessao = $this->armazem->buscar($usuario, $id);
        if (!$sessao->status->isRecebendo()) {
            return $sessao;
        }
        if (!$sessao->isTodasPartesRecebidas() || $this->armazem->tamanhoGravado($sessao) !== $sessao->tamanhoBytes) {
            throw EditorVideoException::partesFaltando();
        }

        $caminhoOrigem = $this->armazem->caminhoArquivoOrigem($sessao);
        $mimeReal = $this->armazem->detectarMimeReal($caminhoOrigem);
        if (!RegrasEditorVideo::conteudoDeVideo($mimeReal)) {
            $this->armazem->remover($sessao);
            throw EditorVideoException::conteudoNaoEhVideo();
        }

        try {
            $metadata = $this->renderizador->inspecionar($caminhoOrigem);
        } catch (EditorVideoException $erro) {
            $this->armazem->remover($sessao);
            throw $erro;
        }

        $sessao->registrarInspecao($metadata);
        $this->armazem->salvar($sessao);
        $this->gerarPreviaCor->agendarSeNecessario($sessao);

        return $sessao;
    }

    public function estadoPreviaCor(SessaoEditorVideo $sessao): EstadoPreviaCorVideoDTO
    {
        return $this->armazem->lerEstadoPreviaCor($sessao);
    }

    public function caminhoPreviaCorPronta(Usuario $usuario, string $id): string
    {
        $sessao = $this->armazem->buscar($usuario, $id);
        if (!$this->armazem->lerEstadoPreviaCor($sessao)->isPronta()) {
            throw EditorVideoException::previaCorIndisponivel();
        }

        return $this->armazem->caminhoPreviaCor($sessao);
    }

    public function consultar(Usuario $usuario, string $id): SessaoEditorVideo
    {
        return $this->armazem->buscar($usuario, $id);
    }

    public function cancelar(Usuario $usuario, string $id): void
    {
        $sessao = $this->armazem->buscar($usuario, $id);
        if ($sessao->status->isEmAndamento()) {
            return;
        }

        $this->armazem->remover($sessao);
    }
}
