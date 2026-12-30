<?php

declare(strict_types=1);

namespace App\Infra\ConversorVideo;

use App\DataObject\ConversorVideo\MetadataVideoOrigemDTO;
use App\DataObject\ConversorVideo\PassoConversaoVideoDTO;
use App\DataObject\ConversorVideo\PlanoConversaoVideoDTO;
use App\Exception\ConversorVideo\ConversorVideoException;
use App\Interface\ConversorVideoInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\Process\Process;

final readonly class ConversorFfmpegVideoClient implements ConversorVideoInterface
{
    private const int TIMEOUT_INSPECAO_SEGUNDOS = 60;
    private const int TIMEOUT_PASSO_SEGUNDOS = 43_200;
    private const int ESPERA_ENCERRAMENTO_SEGUNDOS = 5;
    private const int PRIORIDADE_NICE = 10;
    private const int LIMITE_ERRO_LOG = 1000;
    private const int PERCENTUAL_MAXIMO_PASSO = 99;
    private const int PERCENTUAL_COMPLETO = 100;
    private const float MICROSSEGUNDOS_POR_SEGUNDO = 1_000_000.0;
    private const int MILISSEGUNDOS_POR_KBPS = 1000;

    public function __construct(
        private LoggerInterface $logger,
    ) {
    }

    public function inspecionar(string $caminho): MetadataVideoOrigemDTO
    {
        $process = new Process([
            'ffprobe',
            '-v', 'error',
            '-show_entries', 'format=duration,bit_rate:stream=codec_type,codec_name,width,height,color_transfer,avg_frame_rate',
            '-of', 'json',
            $caminho,
        ]);
        $process->setTimeout(self::TIMEOUT_INSPECAO_SEGUNDOS);
        $process->run();

        if (!$process->isSuccessful()) {
            throw ConversorVideoException::falhaAoInspecionar();
        }

        $dados = json_decode($process->getOutput(), true);
        if (!is_array($dados) || !is_array($dados['streams'] ?? null)) {
            throw ConversorVideoException::falhaAoInspecionar();
        }

        return $this->montarMetadata($dados);
    }

    public function converter(PlanoConversaoVideoDTO $plano, string $caminhoSaida, callable $aoProgredir, callable $foiCancelado): void
    {
        $totalPassos = count($plano->passos);

        try {
            foreach ($plano->passos as $indice => $passo) {
                $this->executarPasso($passo, $indice, $totalPassos, $caminhoSaida, $aoProgredir, $foiCancelado);
            }
        } catch (\Throwable $erro) {
            $this->descartarSaida($caminhoSaida);
            throw $erro;
        } finally {
            $this->limparTemporarios($plano->prefixosTemporarios);
        }

        if (!is_file($caminhoSaida) || 0 === filesize($caminhoSaida)) {
            throw ConversorVideoException::falhaAoConverter();
        }

        $aoProgredir(self::PERCENTUAL_COMPLETO, '');
    }

    /**
     * @param array<string, mixed> $dados
     */
    private function montarMetadata(array $dados): MetadataVideoOrigemDTO
    {
        $codecVideo = '';
        $codecAudio = null;
        $largura = 0;
        $altura = 0;
        $quadros = 0.0;
        $transferencia = '';

        foreach ($dados['streams'] as $fluxo) {
            if (!is_array($fluxo)) {
                continue;
            }
            $tipo = (string) ($fluxo['codec_type'] ?? '');
            if ('video' === $tipo && '' === $codecVideo) {
                $codecVideo = (string) ($fluxo['codec_name'] ?? '');
                $largura = (int) ($fluxo['width'] ?? 0);
                $altura = (int) ($fluxo['height'] ?? 0);
                $transferencia = (string) ($fluxo['color_transfer'] ?? '');
                $quadros = $this->lerQuadrosPorSegundo((string) ($fluxo['avg_frame_rate'] ?? ''));
            }
            if ('audio' === $tipo && null === $codecAudio) {
                $codecAudio = (string) ($fluxo['codec_name'] ?? '');
            }
        }

        $duracao = (float) ($dados['format']['duration'] ?? 0.0);
        if ('' === $codecVideo || $duracao <= 0.0) {
            throw ConversorVideoException::falhaAoInspecionar();
        }

        return new MetadataVideoOrigemDTO(
            duracaoSegundos: round($duracao, 3),
            largura: $largura,
            altura: $altura,
            codecVideo: $codecVideo,
            codecAudio: $codecAudio,
            quadrosPorSegundo: $quadros,
            transferenciaCor: $transferencia,
            bitrateKbps: (int) round(((int) ($dados['format']['bit_rate'] ?? 0)) / self::MILISSEGUNDOS_POR_KBPS),
        );
    }

    private function lerQuadrosPorSegundo(string $fracao): float
    {
        $partes = explode('/', $fracao);
        $denominador = (float) ($partes[1] ?? 1.0);

        return $denominador > 0.0 ? round(((float) $partes[0]) / $denominador, 2) : 0.0;
    }

    /**
     * @param callable(int, string): void $aoProgredir
     * @param callable(): bool            $foiCancelado
     */
    private function executarPasso(PassoConversaoVideoDTO $passo, int $indice, int $totalPassos, string $caminhoSaida, callable $aoProgredir, callable $foiCancelado): void
    {
        $process = new Process([
            'nice', '-n', (string) self::PRIORIDADE_NICE,
            'ffmpeg', '-y', '-hide_banner', '-nostdin', '-v', 'error', '-progress', 'pipe:1', '-nostats',
            ...$passo->argumentos,
        ]);
        $process->setTimeout(self::TIMEOUT_PASSO_SEGUNDOS);

        $buffer = '';
        $ultimo = -1;
        $cancelado = false;

        $process->run(function (string $tipo, string $saida) use ($process, $passo, $indice, $totalPassos, $aoProgredir, $foiCancelado, &$buffer, &$ultimo, &$cancelado): void {
            if (Process::OUT !== $tipo) {
                return;
            }
            if ($foiCancelado()) {
                $cancelado = true;
                $process->stop(self::ESPERA_ENCERRAMENTO_SEGUNDOS);

                return;
            }

            $buffer .= $saida;
            $linhas = explode("\n", $buffer);
            $buffer = (string) array_pop($linhas);
            foreach ($linhas as $linha) {
                $percentualPasso = $this->extrairPercentual($linha, $passo->duracaoEsperadaSegundos);
                if (null === $percentualPasso) {
                    continue;
                }
                $geral = (int) floor((($indice * self::PERCENTUAL_COMPLETO) + $percentualPasso) / $totalPassos);
                if ($geral <= $ultimo) {
                    continue;
                }
                $ultimo = $geral;
                $aoProgredir(min(self::PERCENTUAL_MAXIMO_PASSO, $geral), $passo->rotulo);
            }
        });

        if ($cancelado || $foiCancelado()) {
            throw ConversorVideoException::conversaoCancelada();
        }
        if (!$process->isSuccessful()) {
            $this->logger->error('Falha ao converter vídeo.', [
                'saida' => $caminhoSaida,
                'erro' => mb_substr($process->getErrorOutput(), -self::LIMITE_ERRO_LOG),
            ]);

            throw ConversorVideoException::falhaAoConverter();
        }
    }

    private function extrairPercentual(string $linha, float $duracaoEsperada): ?int
    {
        if (str_starts_with($linha, 'out_time_us=')) {
            $microsegundos = (float) substr($linha, strlen('out_time_us='));
            if ($microsegundos <= 0.0) {
                return null;
            }

            return min(self::PERCENTUAL_MAXIMO_PASSO, max(1, (int) round((($microsegundos / self::MICROSSEGUNDOS_POR_SEGUNDO) / $duracaoEsperada) * self::PERCENTUAL_COMPLETO)));
        }

        return 'progress=end' === trim($linha) ? self::PERCENTUAL_COMPLETO : null;
    }

    private function descartarSaida(string $caminhoSaida): void
    {
        if (is_file($caminhoSaida)) {
            unlink($caminhoSaida);
        }
    }

    /**
     * @param list<string> $prefixos
     */
    private function limparTemporarios(array $prefixos): void
    {
        foreach ($prefixos as $prefixo) {
            foreach (glob($prefixo.'*') ?: [] as $arquivo) {
                if (is_file($arquivo)) {
                    unlink($arquivo);
                }
            }
        }
    }
}
