<?php

declare(strict_types=1);

namespace App\Service\EditorVideo;

use App\DataObject\EditorVideo\ExportarEdicaoVideoDTO;
use App\DataObject\EditorVideo\SessaoEditorVideo;
use App\Domain\EditorVideo\RegrasEditorVideo;
use App\Entity\Usuario;
use App\Exception\EditorVideo\EditorVideoException;
use App\Interface\ArmazemEditorVideoInterface;
use App\Interface\ArmazenamentoInterface;
use App\Message\ProcessarEdicaoVideoMessage;
use App\Service\Categoria\CategoriaService;
use Symfony\Component\Messenger\MessageBusInterface;

final readonly class SolicitarExportacaoVideoService
{
    public function __construct(
        private ArmazemEditorVideoInterface $armazem,
        private ArmazenamentoInterface $armazenamento,
        private CategoriaService $categoriaService,
        private MessageBusInterface $messageBus,
    ) {
    }

    public function executar(Usuario $usuario, string $sessaoId, ExportarEdicaoVideoDTO $dto): SessaoEditorVideo
    {
        $sessao = $this->armazem->buscar($usuario, $sessaoId);
        if (!$sessao->status->isEditavel()) {
            throw EditorVideoException::sessaoIndisponivelParaExportar();
        }

        if (!$this->armazenamento->existe($this->armazem->caminhoArquivoOrigem($sessao))) {
            throw EditorVideoException::sessaoNaoEncontrada();
        }

        $this->validarTrechos($sessao, $dto);
        if ($dto->destino->isSalvarBiblioteca() && null !== $dto->categoriaId) {
            $this->categoriaService->buscarDoUsuario($dto->categoriaId, $usuario);
        }

        if ($this->armazem->espacoLivreBytes() < RegrasEditorVideo::FOLGA_DISCO_BYTES) {
            throw EditorVideoException::semEspacoEmDisco();
        }

        $sessao->agendarExportacao($dto);
        $this->armazem->salvar($sessao);
        $this->messageBus->dispatch(new ProcessarEdicaoVideoMessage($sessao->usuarioId, $sessao->id));

        return $sessao;
    }

    private function validarTrechos(SessaoEditorVideo $sessao, ExportarEdicaoVideoDTO $dto): void
    {
        $duracaoMaxima = ($sessao->duracaoSegundos ?? 0.0) + 0.5;
        if ($duracaoMaxima <= 0.5 || [] === $dto->trechos) {
            throw EditorVideoException::trechosInvalidos();
        }

        foreach ($dto->trechos as $trecho) {
            if ($trecho->inicioSegundos < 0.0 || $trecho->fimSegundos > $duracaoMaxima) {
                throw EditorVideoException::trechosInvalidos();
            }
            if ($trecho->duracaoSegundos() < RegrasEditorVideo::DURACAO_MINIMA_TRECHO_SEGUNDOS) {
                throw EditorVideoException::trechosInvalidos();
            }
        }
    }
}
