<?php

declare(strict_types=1);

namespace App\Infra\Video;

use App\DataObject\EditorVideo\PerfilCorVideoDTO;
use Psr\Log\LoggerInterface;
use Symfony\Component\Process\Process;

final readonly class CompatibilizadorVideo
{
    private const string CODEC_VIDEO_COMPATIVEL = 'h264';
    private const string CODEC_AUDIO_COMPATIVEL = 'aac';
    private const array PIXEL_COMPATIVEL = ['yuv420p', 'yuvj420p'];
    private const string EXTENSAO_COMPATIVEL = 'mp4';
    private const int TIMEOUT_ANALISE_SEGUNDOS = 30;
    private const int TIMEOUT_CONVERSAO_SEGUNDOS = 14400;
    private const string FILTRO_NORMALIZAR_SAIDA_SDR = 'scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709,format=yuv420p';

    public function __construct(
        private LoggerInterface $logger,
    ) {
    }

    public function ehCompativel(string $caminho): bool
    {
        $fluxos = $this->fluxos($caminho);
        if (null === $fluxos) {
            return true;
        }

        return $this->fluxosCompativeis($caminho, $fluxos);
    }

    public function garantir(string $caminho): string
    {
        if (!is_file($caminho)) {
            return $caminho;
        }

        $fluxos = $this->fluxos($caminho);
        if (null === $fluxos || $this->fluxosCompativeis($caminho, $fluxos)) {
            return $caminho;
        }

        $copiarVideo = $this->videoCompativel($fluxos['video']);
        $copiarAudio = $this->audioCompativel($fluxos['audio']);

        $baseSemExtensao = preg_replace('/\.[^.\/]+$/', '', $caminho);
        $destino = (is_string($baseSemExtensao) ? $baseSemExtensao : $caminho).'.'.self::EXTENSAO_COMPATIVEL;
        $temporario = $destino.'.convertendo.'.self::EXTENSAO_COMPATIVEL;
        $mtimeOriginal = filemtime($caminho);

        $argumentosVideo = $copiarVideo
            ? ['-c:v', 'copy']
            : [
                '-c:v', 'libx264',
                '-preset', 'veryfast',
                '-crf', '20',
                '-pix_fmt', 'yuv420p',
                '-color_range', 'tv',
                '-colorspace', 'bt709',
                '-color_primaries', 'bt709',
                '-color_trc', 'bt709',
                '-vf', $this->montarFiltroVideoSdr($fluxos['video']['cor'] ?? null),
            ];

        $process = new Process([
            'ffmpeg', '-y', '-v', 'error', '-i', $caminho,
            '-map', '0:v:0', '-map', '0:a:0?', '-map_metadata', '0',
            ...$argumentosVideo,
            ...($copiarAudio ? ['-c:a', 'copy'] : ['-c:a', 'aac', '-b:a', '160k']),
            '-movflags', '+faststart',
            $temporario,
        ]);
        $process->setTimeout(self::TIMEOUT_CONVERSAO_SEGUNDOS);
        $process->run();

        if (!$process->isSuccessful() || !is_file($temporario) || 0 === filesize($temporario)) {
            $this->logger->warning('Não foi possível converter o vídeo para H.264/AAC; ficou o original.', [
                'arquivo' => $caminho,
                'erro' => mb_substr($process->getErrorOutput(), -500),
            ]);
            if (is_file($temporario)) {
                unlink($temporario);
            }

            return $caminho;
        }

        rename($temporario, $destino);
        if ($destino !== $caminho && is_file($caminho)) {
            unlink($caminho);
        }

        if (false !== $mtimeOriginal) {
            @touch($destino, $mtimeOriginal);
        }

        return $destino;
    }

    private function montarFiltroVideoSdr(?PerfilCorVideoDTO $perfilCor): string
    {
        $filtros = [];

        if (null !== $perfilCor && $perfilCor->isHdr()) {
            $filtros[] = sprintf(
                'setparams=color_primaries=bt2020:color_trc=%s:colorspace=bt2020nc:range=%s',
                $perfilCor->transferenciaHdrFfmpeg(),
                $perfilCor->faixaEntradaFfmpeg(),
            );
            $filtros[] = 'zscale=t=linear:npl=100';
            $filtros[] = 'format=gbrpf32le';
            $filtros[] = 'zscale=p=bt709';
            $filtros[] = 'tonemap=tonemap=hable:desat=0';
            $filtros[] = 'zscale=t=bt709:m=bt709:r=tv';
            $filtros[] = 'format=yuv420p';
        } elseif (null !== $perfilCor && $perfilCor->isGamaAmpla()) {
            $filtros[] = sprintf(
                'setparams=color_primaries=bt2020:color_trc=bt709:colorspace=bt2020nc:range=%s',
                $perfilCor->faixaEntradaFfmpeg(),
            );
            $filtros[] = 'zscale=p=bt709:t=bt709:m=bt709:r=tv';
            $filtros[] = 'format=yuv420p';
        }

        $filtros[] = self::FILTRO_NORMALIZAR_SAIDA_SDR;

        return implode(',', $filtros);
    }

    /**
     * @param array{video: ?array{codec: string, pixel: string, cor: PerfilCorVideoDTO}, audio: ?array{codec: string}} $fluxos
     */
    private function fluxosCompativeis(string $caminho, array $fluxos): bool
    {
        return self::EXTENSAO_COMPATIVEL === strtolower(pathinfo($caminho, PATHINFO_EXTENSION))
            && $this->videoCompativel($fluxos['video'])
            && $this->audioCompativel($fluxos['audio']);
    }

    /**
     * @param array{codec: string, pixel: string, cor: PerfilCorVideoDTO}|null $video
     */
    private function videoCompativel(?array $video): bool
    {
        return null !== $video
            && self::CODEC_VIDEO_COMPATIVEL === $video['codec']
            && in_array($video['pixel'], self::PIXEL_COMPATIVEL, true)
            && !$video['cor']->isHdr();
    }

    /**
     * @param array{codec: string}|null $audio
     */
    private function audioCompativel(?array $audio): bool
    {
        return null === $audio || self::CODEC_AUDIO_COMPATIVEL === $audio['codec'];
    }

    /**
     * @return array{video: ?array{codec: string, pixel: string, cor: PerfilCorVideoDTO}, audio: ?array{codec: string}}|null
     */
    private function fluxos(string $caminho): ?array
    {
        $process = new Process([
            'ffprobe',
            '-v', 'error',
            '-show_entries', 'stream=codec_type,codec_name,pix_fmt,color_transfer,color_primaries,color_space,color_range',
            '-of', 'json',
            $caminho,
        ]);
        $process->setTimeout(self::TIMEOUT_ANALISE_SEGUNDOS);
        $process->run();

        $dados = json_decode($process->getOutput(), true);
        if (!$process->isSuccessful() || !is_array($dados) || !is_array($dados['streams'] ?? null)) {
            return null;
        }

        $video = null;
        $audio = null;
        foreach ($dados['streams'] as $fluxo) {
            $tipo = is_array($fluxo) ? ($fluxo['codec_type'] ?? null) : null;
            if ('video' === $tipo && null === $video) {
                $video = [
                    'codec' => (string) ($fluxo['codec_name'] ?? ''),
                    'pixel' => (string) ($fluxo['pix_fmt'] ?? ''),
                    'cor' => new PerfilCorVideoDTO(
                        transferencia: (string) ($fluxo['color_transfer'] ?? ''),
                        primarias: (string) ($fluxo['color_primaries'] ?? ''),
                        espacoCor: (string) ($fluxo['color_space'] ?? ''),
                        faixaCor: (string) ($fluxo['color_range'] ?? ''),
                    ),
                ];
            }
            if ('audio' === $tipo && null === $audio) {
                $audio = ['codec' => (string) ($fluxo['codec_name'] ?? '')];
            }
        }

        return ['video' => $video, 'audio' => $audio];
    }
}
