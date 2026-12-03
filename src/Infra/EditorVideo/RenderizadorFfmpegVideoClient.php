<?php

declare(strict_types=1);

namespace App\Infra\EditorVideo;

use App\DataObject\EditorVideo\AjustesEdicaoVideoDTO;
use App\DataObject\EditorVideo\MetadataVideoInspecionadoDTO;
use App\DataObject\EditorVideo\PerfilCorVideoDTO;
use App\DataObject\EditorVideo\TrechoEdicaoVideoDTO;
use App\Domain\EditorVideo\MontadorFiltroFfmpegVideo;
use App\Exception\EditorVideo\EditorVideoException;
use App\Interface\RenderizadorVideoInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\Process\Process;

final readonly class RenderizadorFfmpegVideoClient implements RenderizadorVideoInterface
{
    private const int TIMEOUT_INSPECAO_SEGUNDOS = 60;
    private const int TIMEOUT_RENDER_SEGUNDOS = 7200;
    private const string THREADS_FFMPEG = '2';
    private const string PRESET_X264 = 'veryfast';
    private const string CRF_X264 = '20';
    private const string BITRATE_AUDIO = '160k';
    private const string PRESET_PREVIA_COR = 'ultrafast';
    private const string CRF_PREVIA_COR = '24';
    private const string GOP_PREVIA_COR = '30';
    private const string BITRATE_AUDIO_PREVIA_COR = '96k';
    private const string SUFIXO_ARQUIVO_PARCIAL = '.parcial';
    private const string FUSO_HORARIO_PADRAO = 'America/Sao_Paulo';
    private const string FORMATO_CREATION_TIME = 'Y-m-d\TH:i:s\Z';

    public function __construct(
        private MontadorFiltroFfmpegVideo $montadorFiltro,
        private LoggerInterface $logger,
    ) {
    }

    public function inspecionar(string $caminho): MetadataVideoInspecionadoDTO
    {
        $process = new Process([
            'ffprobe',
            '-v', 'error',
            '-show_entries', 'format=duration:stream=codec_type,codec_name,width,height,color_transfer',
            '-of', 'json',
            $caminho,
        ]);
        $process->setTimeout(self::TIMEOUT_INSPECAO_SEGUNDOS);
        $process->run();

        if (!$process->isSuccessful()) {
            throw EditorVideoException::falhaAoInspecionarVideo();
        }

        $dados = json_decode($process->getOutput(), true);
        if (!is_array($dados) || !is_array($dados['streams'] ?? null)) {
            throw EditorVideoException::falhaAoInspecionarVideo();
        }

        $largura = 0;
        $altura = 0;
        $codecVideo = '';
        $temAudio = false;
        $hdr = false;

        foreach ($dados['streams'] as $fluxo) {
            if (!is_array($fluxo)) {
                continue;
            }
            $tipo = (string) ($fluxo['codec_type'] ?? '');
            if ('video' === $tipo && '' === $codecVideo) {
                $codecVideo = (string) ($fluxo['codec_name'] ?? '');
                $largura = (int) ($fluxo['width'] ?? 0);
                $altura = (int) ($fluxo['height'] ?? 0);
                $hdr = (new PerfilCorVideoDTO(transferencia: (string) ($fluxo['color_transfer'] ?? '')))->isHdr();
            }
            if ('audio' === $tipo) {
                $temAudio = true;
            }
        }

        $duracao = (float) ($dados['format']['duration'] ?? 0.0);
        if ('' === $codecVideo || $duracao <= 0.0) {
            throw EditorVideoException::falhaAoInspecionarVideo();
        }

        return new MetadataVideoInspecionadoDTO(
            duracaoSegundos: round($duracao, 3),
            largura: $largura,
            altura: $altura,
            temAudio: $temAudio,
            codecVideo: $codecVideo,
            hdr: $hdr,
        );
    }

    public function gerarPreviaCor(string $caminhoOrigem, string $caminhoDestino, float $duracaoSegundos, callable $aoProgredir): void
    {
        $caminhoParcial = $caminhoDestino.self::SUFIXO_ARQUIVO_PARCIAL;
        $filtros = $this->montadorFiltro->montarFiltrosPreviaCor($this->inspecionarCor($caminhoOrigem));

        $comando = [
            'ffmpeg', '-y', '-v', 'error', '-nostats',
            '-progress', 'pipe:1',
            '-threads', self::THREADS_FFMPEG,
            '-i', $caminhoOrigem,
            '-map', '0:v:0',
            '-map', '0:a:0?',
            '-vf', implode(',', $filtros),
            '-c:v', 'libx264',
            '-preset', self::PRESET_PREVIA_COR,
            '-crf', self::CRF_PREVIA_COR,
            '-g', self::GOP_PREVIA_COR,
            '-pix_fmt', 'yuv420p',
            '-color_range', 'tv',
            '-colorspace', 'bt709',
            '-color_primaries', 'bt709',
            '-color_trc', 'bt709',
            '-threads', self::THREADS_FFMPEG,
            '-c:a', 'aac',
            '-b:a', self::BITRATE_AUDIO_PREVIA_COR,
            '-movflags', '+faststart',
            '-f', 'mp4',
            $caminhoParcial,
        ];

        $this->executarFfmpeg($comando, $caminhoParcial, max(0.1, $duracaoSegundos), $aoProgredir);

        if (!rename($caminhoParcial, $caminhoDestino)) {
            throw EditorVideoException::falhaAoRenderizarVideo();
        }
    }

    public function renderizarUnido(
        string $caminhoOrigem,
        string $caminhoDestino,
        array $trechos,
        AjustesEdicaoVideoDTO $ajustes,
        bool $temAudioOrigem,
        ?\DateTimeImmutable $dataCaptura,
        callable $aoProgredir,
    ): void {
        $incluirAudio = $temAudioOrigem && !$ajustes->mudo && $ajustes->volume > 0;

        $duracaoTotal = 0.0;
        foreach ($trechos as $trecho) {
            $duracaoTotal += $trecho->duracaoSegundos();
        }
        $duracaoEsperada = max(0.1, $duracaoTotal / max(0.25, $ajustes->velocidade));
        $perfilCor = $this->inspecionarCor($caminhoOrigem);
        $grafo = $this->montadorFiltro->montarFilterComplexUnido($trechos, $ajustes, $incluirAudio, $duracaoEsperada, $perfilCor, $dataCaptura);

        $comando = [
            'ffmpeg', '-y', '-v', 'error', '-nostats',
            '-progress', 'pipe:1',
            '-i', $caminhoOrigem,
            '-filter_complex', $grafo['filterComplex'],
            '-map', $grafo['mapVideo'],
        ];

        if (null !== $grafo['mapAudio']) {
            $comando[] = '-map';
            $comando[] = $grafo['mapAudio'];
            $comando[] = '-c:a';
            $comando[] = 'aac';
            $comando[] = '-b:a';
            $comando[] = self::BITRATE_AUDIO;
        }

        if (null === $grafo['mapAudio']) {
            $comando[] = '-an';
        }

        $comando = [
            ...$comando,
            ...$this->argumentosSaidaComuns($dataCaptura, $ajustes->qualidadeSaida),
            $caminhoDestino,
        ];

        $this->executarFfmpeg($comando, $caminhoDestino, $duracaoEsperada, $aoProgredir);
    }

    public function renderizarTrecho(
        string $caminhoOrigem,
        string $caminhoDestino,
        TrechoEdicaoVideoDTO $trecho,
        AjustesEdicaoVideoDTO $ajustes,
        bool $temAudioOrigem,
        ?\DateTimeImmutable $dataCaptura,
        callable $aoProgredir,
    ): void {
        $incluirAudio = $temAudioOrigem && !$ajustes->mudo && $ajustes->volume > 0;
        $duracaoTrecho = max(0.1, $trecho->duracaoSegundos());
        $duracaoEsperada = max(0.1, $duracaoTrecho / max(0.25, $ajustes->velocidade));
        $perfilCor = $this->inspecionarCor($caminhoOrigem);

        $comando = [
            'ffmpeg', '-y', '-v', 'error', '-nostats',
            '-progress', 'pipe:1',
            '-ss', sprintf('%.3f', $trecho->inicioSegundos),
            '-t', sprintf('%.3f', $duracaoTrecho),
            '-i', $caminhoOrigem,
            '-map', '0:v:0',
            '-vf', implode(',', $this->montadorFiltro->montarFiltrosVideo($ajustes, $duracaoEsperada, $perfilCor, $dataCaptura)),
        ];

        if ($incluirAudio) {
            $comando[] = '-map';
            $comando[] = '0:a:0?';
            $filtrosAudio = $this->montadorFiltro->montarFiltrosAudio($ajustes, $duracaoEsperada);
            if ([] !== $filtrosAudio) {
                $comando[] = '-af';
                $comando[] = implode(',', $filtrosAudio);
            }
            $comando[] = '-c:a';
            $comando[] = 'aac';
            $comando[] = '-b:a';
            $comando[] = self::BITRATE_AUDIO;
        }

        if (!$incluirAudio) {
            $comando[] = '-an';
        }

        $comando = [
            ...$comando,
            ...$this->argumentosSaidaComuns($dataCaptura, $ajustes->qualidadeSaida),
            $caminhoDestino,
        ];

        $this->executarFfmpeg($comando, $caminhoDestino, $duracaoEsperada, $aoProgredir);
    }

    public function gerarMiniatura(string $caminhoVideo, string $caminhoDestinoJpg): bool
    {
        $perfilCor = $this->inspecionarCor($caminhoVideo);
        $filtrosMiniatura = [
            ...$this->montadorFiltro->montarFiltrosConversaoCorSdr($perfilCor),
            'scale=480:-2',
        ];

        foreach (['0.5', '0'] as $instante) {
            $process = new Process([
                'ffmpeg', '-y', '-v', 'error',
                '-ss', $instante,
                '-i', $caminhoVideo,
                '-frames:v', '1',
                '-vf', implode(',', $filtrosMiniatura),
                '-q:v', '4',
                $caminhoDestinoJpg,
            ]);
            $process->setTimeout(self::TIMEOUT_INSPECAO_SEGUNDOS);
            $process->run();
            if ($process->isSuccessful() && is_file($caminhoDestinoJpg) && filesize($caminhoDestinoJpg) > 0) {
                return true;
            }
        }

        return false;
    }

    private function inspecionarCor(string $caminho): PerfilCorVideoDTO
    {
        $process = new Process([
            'ffprobe',
            '-v', 'error',
            '-select_streams', 'v:0',
            '-show_entries', 'stream=color_transfer,color_primaries,color_space,color_range',
            '-of', 'json',
            $caminho,
        ]);
        $process->setTimeout(self::TIMEOUT_INSPECAO_SEGUNDOS);
        $process->run();

        if (!$process->isSuccessful()) {
            return PerfilCorVideoDTO::padraoSdr();
        }

        $dados = json_decode($process->getOutput(), true);
        if (!is_array($dados) || !is_array($dados['streams'][0] ?? null)) {
            return PerfilCorVideoDTO::padraoSdr();
        }

        $fluxo = $dados['streams'][0];

        return new PerfilCorVideoDTO(
            transferencia: (string) ($fluxo['color_transfer'] ?? ''),
            primarias: (string) ($fluxo['color_primaries'] ?? ''),
            espacoCor: (string) ($fluxo['color_space'] ?? ''),
            faixaCor: (string) ($fluxo['color_range'] ?? ''),
        );
    }

    /**
     * @return list<string>
     */
    private function argumentosSaidaComuns(?\DateTimeImmutable $dataCaptura, string $qualidadeSaida): array
    {
        $crf = $this->montadorFiltro->crfParaQualidade($qualidadeSaida);
        $args = [
            '-c:v', 'libx264',
            '-preset', self::PRESET_X264,
            '-crf', $crf,
            '-pix_fmt', 'yuv420p',
            '-color_range', 'tv',
            '-colorspace', 'bt709',
            '-color_primaries', 'bt709',
            '-color_trc', 'bt709',
            '-threads', self::THREADS_FFMPEG,
            '-movflags', '+faststart',
        ];

        if (null !== $dataCaptura) {
            $creationTime = $dataCaptura
                ->setTimezone(new \DateTimeZone(self::FUSO_HORARIO_PADRAO))
                ->format(self::FORMATO_CREATION_TIME);
            $args[] = '-metadata';
            $args[] = 'creation_time='.$creationTime;
        }

        return $args;
    }

    /**
     * @param list<string>        $comando
     * @param callable(int): void $aoProgredir
     */
    private function executarFfmpeg(array $comando, string $caminhoDestino, float $duracaoEsperada, callable $aoProgredir): void
    {
        $process = new Process($comando);
        $process->setTimeout(self::TIMEOUT_RENDER_SEGUNDOS);

        $ultimoProgresso = -1;
        $buffer = '';

        $process->run(function (string $tipo, string $saida) use ($duracaoEsperada, $aoProgredir, &$ultimoProgresso, &$buffer): void {
            if (Process::OUT !== $tipo) {
                return;
            }

            $buffer .= $saida;
            $linhas = explode("\n", $buffer);
            $buffer = (string) array_pop($linhas);

            foreach ($linhas as $linha) {
                $progresso = $this->extrairProgressoLinha($linha, $duracaoEsperada);
                if (null === $progresso || $progresso <= $ultimoProgresso) {
                    continue;
                }
                $ultimoProgresso = $progresso;
                $aoProgredir($progresso);
            }
        });

        if (!$process->isSuccessful() || !is_file($caminhoDestino) || 0 === filesize($caminhoDestino)) {
            $this->logger->error('Falha ao renderizar vídeo no editor.', [
                'destino' => $caminhoDestino,
                'erro' => mb_substr($process->getErrorOutput(), -1000),
            ]);
            if (is_file($caminhoDestino)) {
                unlink($caminhoDestino);
            }
            throw EditorVideoException::falhaAoRenderizarVideo();
        }

        $aoProgredir(100);
    }

    private function extrairProgressoLinha(string $linha, float $duracaoEsperada): ?int
    {
        if (str_starts_with($linha, 'out_time_us=')) {
            $microsegundos = (float) substr($linha, strlen('out_time_us='));
            if ($microsegundos <= 0.0) {
                return null;
            }

            return min(99, max(1, (int) round((($microsegundos / 1_000_000.0) / $duracaoEsperada) * 100.0)));
        }

        if ('progress=end' === trim($linha)) {
            return 100;
        }

        return null;
    }
}
