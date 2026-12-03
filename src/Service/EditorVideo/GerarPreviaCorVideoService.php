<?php

declare(strict_types=1);

namespace App\Service\EditorVideo;

use App\DataObject\EditorVideo\EstadoPreviaCorVideoDTO;
use App\DataObject\EditorVideo\SessaoEditorVideo;
use App\Interface\ArmazemEditorVideoInterface;
use App\Interface\RenderizadorVideoInterface;
use App\Message\GerarPreviaCorVideoMessage;
use Psr\Log\LoggerInterface;
use Symfony\Component\Messenger\MessageBusInterface;

final readonly class GerarPreviaCorVideoService
{
    private const int PASSO_PROGRESSO_SALVO = 3;

    public function __construct(
        private ArmazemEditorVideoInterface $armazem,
        private RenderizadorVideoInterface $renderizador,
        private MessageBusInterface $messageBus,
        private LoggerInterface $logger,
    ) {
    }

    public function agendarSeNecessario(SessaoEditorVideo $sessao): void
    {
        if (!$sessao->origemHdr) {
            return;
        }

        $estado = $this->armazem->lerEstadoPreviaCor($sessao);
        if (null !== $estado->status) {
            return;
        }

        $this->armazem->salvarEstadoPreviaCor($sessao, EstadoPreviaCorVideoDTO::gerando(0));
        $this->messageBus->dispatch(new GerarPreviaCorVideoMessage($sessao->usuarioId, $sessao->id));
    }

    public function executar(int $usuarioId, string $sessaoId): void
    {
        try {
            $sessao = $this->armazem->buscarPorDono($usuarioId, $sessaoId);
        } catch (\DomainException) {
            return;
        }

        if (!$sessao->origemHdr || $this->armazem->lerEstadoPreviaCor($sessao)->isPronta()) {
            return;
        }

        $ultimoSalvo = 0;
        $aoProgredir = function (int $progresso) use ($sessao, &$ultimoSalvo): void {
            if ($progresso - $ultimoSalvo < self::PASSO_PROGRESSO_SALVO) {
                return;
            }
            $ultimoSalvo = $progresso;
            $this->armazem->salvarEstadoPreviaCor($sessao, EstadoPreviaCorVideoDTO::gerando($progresso));
        };

        try {
            $this->renderizador->gerarPreviaCor(
                $this->armazem->caminhoArquivoOrigem($sessao),
                $this->armazem->caminhoPreviaCor($sessao),
                (float) ($sessao->duracaoSegundos ?? 0.0),
                $aoProgredir,
            );
            $this->armazem->salvarEstadoPreviaCor($sessao, EstadoPreviaCorVideoDTO::pronta());
        } catch (\Throwable $erro) {
            $this->logger->error('Falha ao gerar prévia de cor do editor de vídeo.', [
                'sessao' => $sessaoId,
                'erro' => $erro->getMessage(),
            ]);
            $this->armazem->salvarEstadoPreviaCor($sessao, EstadoPreviaCorVideoDTO::erro());
        }
    }
}
