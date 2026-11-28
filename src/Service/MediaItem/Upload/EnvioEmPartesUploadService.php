<?php

declare(strict_types=1);

namespace App\Service\MediaItem\Upload;

use App\DataObject\IniciarEnvioUploadDTO;
use App\DataObject\SessaoUploadManual;
use App\Domain\MediaItem\RegrasUploadManual;
use App\Entity\Usuario;
use App\Enum\StatusSessaoUpload;
use App\Exception\MediaItem\UploadManualException;
use App\Message\ProcessarUploadManualMessage;
use App\Service\Categoria\CategoriaService;
use Symfony\Component\Messenger\MessageBusInterface;

/**
 * Envio de fotos e vídeos em pedaços de 16 MB: cada pedaço é uma requisição curta, que o navegador
 * repete sozinho se a internet oscilar. No fim, o processamento (hashes, duplicados, categoria)
 * roda na fila, sem prender a requisição.
 */
final readonly class EnvioEmPartesUploadService
{
    public function __construct(
        private ArmazemSessoesUploadService $armazem,
        private CategoriaService $categoriaService,
        private MessageBusInterface $messageBus,
    ) {
    }

    public function iniciar(Usuario $usuario, IniciarEnvioUploadDTO $dto): SessaoUploadManual
    {
        if (!RegrasUploadManual::mimePermitido($dto->tipoMime)) {
            throw UploadManualException::tipoNaoPermitido();
        }
        if ($dto->tamanhoBytes <= 0) {
            throw UploadManualException::arquivoVazio();
        }
        if ($dto->tamanhoBytes > RegrasUploadManual::LIMITE_ARQUIVO_BYTES) {
            throw UploadManualException::arquivoGrandeDemais();
        }
        if (null !== $dto->categoriaId) {
            $this->categoriaService->buscarDoUsuario($dto->categoriaId, $usuario);
        }

        $this->armazem->limparAbandonadas();
        if ($this->armazem->espacoLivreBytes() < $dto->tamanhoBytes + RegrasUploadManual::FOLGA_DISCO_BYTES) {
            throw UploadManualException::semEspacoEmDisco();
        }

        return $this->armazem->criar($usuario, $dto->nome, $dto->tamanhoBytes, strtolower($dto->tipoMime), $dto->categoriaId, $dto->modificadoEmMs, $dto->dataCaptura);
    }

    /**
     * @param resource $conteudo
     */
    public function receberParte(Usuario $usuario, string $id, int $indice, $conteudo): SessaoUploadManual
    {
        $sessao = $this->armazem->buscar($usuario, $id);
        if (StatusSessaoUpload::Recebendo !== $sessao->status) {
            throw UploadManualException::sessaoNaoRecebePartes();
        }
        if ($indice < 0 || $indice >= $sessao->totalPartes()) {
            throw UploadManualException::parteInvalida();
        }

        $gravados = $this->armazem->gravarParte($sessao, $indice, $conteudo);
        if ($gravados !== RegrasUploadManual::tamanhoDaParte($indice, $sessao->tamanhoBytes)) {
            throw UploadManualException::parteInvalida();
        }

        $sessao->registrarParte($indice);
        $this->armazem->salvar($sessao);

        return $sessao;
    }

    public function concluir(Usuario $usuario, string $id): SessaoUploadManual
    {
        $sessao = $this->armazem->buscar($usuario, $id);
        if (StatusSessaoUpload::Recebendo !== $sessao->status) {
            return $sessao;
        }
        if (!$sessao->recebeuTudo() || $this->armazem->tamanhoGravado($sessao) !== $sessao->tamanhoBytes) {
            throw UploadManualException::partesFaltando();
        }

        $mimeReal = (string) @mime_content_type($this->armazem->caminhoDados($sessao));
        if (!RegrasUploadManual::conteudoDeMidia($mimeReal)) {
            $this->armazem->remover($sessao);
            throw UploadManualException::conteudoDiferenteDoTipo();
        }

        $sessao->status = StatusSessaoUpload::Processando;
        $this->armazem->salvar($sessao);
        $this->messageBus->dispatch(new ProcessarUploadManualMessage($sessao->usuarioId, $sessao->id));

        return $sessao;
    }

    public function consultar(Usuario $usuario, string $id): SessaoUploadManual
    {
        return $this->armazem->buscar($usuario, $id);
    }

    public function cancelar(Usuario $usuario, string $id): void
    {
        $sessao = $this->armazem->buscar($usuario, $id);
        if (StatusSessaoUpload::Processando === $sessao->status) {
            return;
        }
        $this->armazem->remover($sessao);
    }
}
