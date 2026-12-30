<?php

declare(strict_types=1);

namespace App\Service\ConversorVideo;

use App\DataObject\ConversorVideo\TarefaConversaoVideo;
use App\Domain\ConversorVideo\MontadorComandoConversaoVideo;
use App\Domain\ConversorVideo\RegrasConversaoVideo;
use App\Enum\StatusTarefaConversaoVideo;
use App\Exception\ConversorVideo\ConversorVideoException;
use App\Interface\ArmazemConversaoVideoInterface;
use App\Interface\ConversorVideoInterface;
use Psr\Log\LoggerInterface;

final readonly class ProcessarConversaoVideoService
{
    private const string ETAPA_INICIAL = 'Preparando';
    private const string AVISO_RESULTADO_MAIOR = 'O resultado ficou maior que o original: o vídeo já estava bem comprimido. Tente o perfil Equilibrada, Máxima compressão ou um tamanho alvo.';
    private const int MILISSEGUNDOS_POR_SEGUNDO = 1000;

    public function __construct(
        private ArmazemConversaoVideoInterface $armazem,
        private ConversorVideoInterface $conversor,
        private MontadorComandoConversaoVideo $montador,
        private LoggerInterface $logger,
    ) {
    }

    public function executar(int $usuarioId, string $id): void
    {
        $tarefa = $this->armazem->buscarPorDono($usuarioId, $id);
        $especificacao = $tarefa?->especificacao;
        if (null === $tarefa || null === $especificacao || StatusTarefaConversaoVideo::NaFila !== $tarefa->status) {
            return;
        }

        $tarefa->atualizarProgresso(0, self::ETAPA_INICIAL);
        $this->armazem->salvar($tarefa);
        $this->armazem->removerSaida($tarefa);

        $nomeSaida = RegrasConversaoVideo::nomeArquivoSaida($tarefa->nome, $especificacao->acao, $especificacao->formato);
        $caminhoSaida = $this->armazem->caminhoSaida($tarefa, $nomeSaida);

        try {
            $plano = $this->montador->montar($tarefa, $this->armazem->caminhoOrigem($tarefa), $caminhoSaida, $this->armazem->pastaTrabalho($tarefa));
            $this->conversor->converter(
                $plano,
                $caminhoSaida,
                function (int $percentual, string $etapa) use ($tarefa): void {
                    $tarefa->atualizarProgresso($percentual, '' === $etapa ? (string) $tarefa->etapa : $etapa);
                    $this->armazem->salvar($tarefa);
                },
                fn (): bool => $this->armazem->cancelamentoSolicitado($tarefa),
            );
        } catch (\Throwable $erro) {
            $this->tratarFalha($tarefa, $erro);

            return;
        }

        $this->concluir($tarefa, $nomeSaida, $caminhoSaida, $plano->observacao);
    }

    private function concluir(TarefaConversaoVideo $tarefa, string $nomeSaida, string $caminhoSaida, ?string $observacao): void
    {
        if (null !== $tarefa->modificadoEmMs) {
            $this->armazem->definirDataModificacao($caminhoSaida, intdiv($tarefa->modificadoEmMs, self::MILISSEGUNDOS_POR_SEGUNDO));
        }

        $tamanhoSaida = $this->armazem->tamanhoDoArquivo($caminhoSaida);
        $tarefa->concluir($nomeSaida, $tamanhoSaida, $this->observacaoFinal($tarefa, $tamanhoSaida, $observacao));
        $this->armazem->salvar($tarefa);
    }

    private function observacaoFinal(TarefaConversaoVideo $tarefa, int $tamanhoSaida, ?string $observacao): ?string
    {
        $especificacao = $tarefa->especificacao;
        $ficouMaior = null !== $especificacao && $especificacao->acao->isComprimir() && !$especificacao->temCorte() && $tamanhoSaida >= $tarefa->tamanhoBytes;

        return $ficouMaior ? self::AVISO_RESULTADO_MAIOR : $observacao;
    }

    private function tratarFalha(TarefaConversaoVideo $tarefa, \Throwable $erro): void
    {
        if ($this->armazem->cancelamentoSolicitado($tarefa)) {
            $this->armazem->remover($tarefa);

            return;
        }

        $this->logger->error('Falha ao processar conversão de vídeo.', [
            'tarefa' => $tarefa->id,
            'erro' => $erro->getMessage(),
        ]);

        $mensagem = $erro instanceof ConversorVideoException ? $erro->getMessage() : ConversorVideoException::falhaAoConverter()->getMessage();
        $tarefa->registrarErro($mensagem);
        $this->armazem->salvar($tarefa);
    }
}
