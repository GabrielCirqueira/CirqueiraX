<?php

declare(strict_types=1);

namespace App\MessageHandler;

use App\DataObject\ArquivoUploadManualDTO;
use App\Domain\MediaItem\RegrasUploadManual;
use App\Enum\StatusSessaoUpload;
use App\Interface\ArmazenamentoInterface;
use App\Message\ProcessarUploadManualMessage;
use App\Repository\UsuarioRepository;
use App\Service\MediaItem\Upload\ArmazemSessoesUploadService;
use App\Service\MediaItem\Upload\DetectorDataCapturaService;
use App\Service\MediaItem\UploadManualService;
use Psr\Log\LoggerInterface;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

/**
 * Processa o arquivo montado pelo envio em partes. Erros ficam gravados na sessão (a tela mostra)
 * e não voltam para a fila, para não processar o mesmo arquivo três vezes.
 */
#[AsMessageHandler]
final readonly class ProcessarUploadManualMessageHandler
{
    private const string FORMATO_NOME_ARQUIVO = 'upload_%s_%s.%s';
    private const string FORMATO_DATA_SUFIXO = 'Ymd_His';

    public function __construct(
        private ArmazemSessoesUploadService $armazem,
        private UploadManualService $uploadManualService,
        private UsuarioRepository $usuarioRepository,
        private ArmazenamentoInterface $armazenamentoClient,
        private LoggerInterface $logger,
        private DetectorDataCapturaService $detectorData,
    ) {
    }

    public function __invoke(ProcessarUploadManualMessage $message): void
    {
        $sessao = $this->armazem->buscarPorDono($message->usuarioId, $message->sessaoId);
        if (StatusSessaoUpload::Processando !== $sessao->status) {
            return;
        }

        $usuario = $this->usuarioRepository->buscarPorId($message->usuarioId);
        if (null === $usuario) {
            $this->armazem->remover($sessao);

            return;
        }

        $caminhoFinal = sprintf(
            '%s/%s',
            $this->armazem->pastaAguardandoCategoria(),
            sprintf(self::FORMATO_NOME_ARQUIVO, date(self::FORMATO_DATA_SUFIXO), bin2hex(random_bytes(4)), RegrasUploadManual::extensaoDoMime($sessao->tipoMime)),
        );

        try {
            $this->armazenamentoClient->mover($this->armazem->caminhoDados($sessao), $caminhoFinal);
            $resultado = $this->uploadManualService->processarArquivo(new ArquivoUploadManualDTO(
                caminhoArquivo: $caminhoFinal,
                nomeOriginal: $sessao->nome,
                categoriaId: $sessao->categoriaId,
                metadata: $this->detectorData->detectar($caminhoFinal, $sessao->nome, $sessao->modificadoEmMs, $sessao->dataCaptura),
            ), $usuario);
            $sessao->concluir($resultado->mediaItem()->uuid()?->toString() ?? '', $resultado->ehDuplicado());
        } catch (\Throwable $erro) {
            $this->logger->error('Falha ao processar envio manual.', ['sessao' => $sessao->id, 'erro' => $erro->getMessage()]);
            $sessao->falhar($erro instanceof \DomainException ? $erro->getMessage() : 'Não foi possível processar o arquivo.');
        }

        $this->removerSeExistir($this->armazem->caminhoDados($sessao));
        $this->armazem->salvar($sessao);
    }

    private function removerSeExistir(string $caminho): void
    {
        if ($this->armazenamentoClient->existe($caminho)) {
            $this->armazenamentoClient->remover($caminho);
        }
    }
}
