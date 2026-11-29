<?php

declare(strict_types=1);

namespace App\Infra\Video;

use Psr\Log\LoggerInterface;
use Symfony\Component\Process\Process;

/**
 * Garante que o vídeo baixado abre em qualquer lugar: WhatsApp, iPhone, Google Fotos, TV.
 * Isso exige MP4 com vídeo H.264 em yuv420p e áudio AAC. Instagram e Facebook às vezes só
 * entregam VP9 ou AV1 (o arquivo tem extensão .mp4, mas o WhatsApp diz "não compatível");
 * nesses casos o vídeo é convertido no lugar, com a mesma qualidade visual.
 */
final readonly class CompatibilizadorVideo
{
    private const string CODEC_VIDEO_COMPATIVEL = 'h264';
    private const string CODEC_AUDIO_COMPATIVEL = 'aac';
    private const array PIXEL_COMPATIVEL = ['yuv420p', 'yuvj420p'];
    private const string EXTENSAO_COMPATIVEL = 'mp4';
    private const int TIMEOUT_ANALISE_SEGUNDOS = 30;
    private const int TIMEOUT_CONVERSAO_SEGUNDOS = 3600;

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

    /**
     * Converte para H.264 + AAC quando preciso e devolve o caminho final (sempre .mp4).
     * Se a conversão falhar, mantém o arquivo original e devolve o caminho dele.
     */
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

        $process = new Process([
            'ffmpeg', '-y', '-v', 'error', '-i', $caminho,
            '-map', '0:v:0', '-map', '0:a:0?', '-map_metadata', '0',
            ...($copiarVideo ? ['-c:v', 'copy'] : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2']),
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

    /**
     * @param array{video: ?array{codec: string, pixel: string}, audio: ?array{codec: string}} $fluxos
     */
    private function fluxosCompativeis(string $caminho, array $fluxos): bool
    {
        return self::EXTENSAO_COMPATIVEL === strtolower(pathinfo($caminho, PATHINFO_EXTENSION))
            && $this->videoCompativel($fluxos['video'])
            && $this->audioCompativel($fluxos['audio']);
    }

    /**
     * @param array{codec: string, pixel: string}|null $video
     */
    private function videoCompativel(?array $video): bool
    {
        return null !== $video
            && self::CODEC_VIDEO_COMPATIVEL === $video['codec']
            && in_array($video['pixel'], self::PIXEL_COMPATIVEL, true);
    }

    /**
     * @param array{codec: string}|null $audio
     */
    private function audioCompativel(?array $audio): bool
    {
        return null === $audio || self::CODEC_AUDIO_COMPATIVEL === $audio['codec'];
    }

    /**
     * @return array{video: ?array{codec: string, pixel: string}, audio: ?array{codec: string}}|null
     */
    private function fluxos(string $caminho): ?array
    {
        $process = new Process(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,pix_fmt', '-of', 'json', $caminho]);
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
                $video = ['codec' => (string) ($fluxo['codec_name'] ?? ''), 'pixel' => (string) ($fluxo['pix_fmt'] ?? '')];
            }
            if ('audio' === $tipo && null === $audio) {
                $audio = ['codec' => (string) ($fluxo['codec_name'] ?? '')];
            }
        }

        return ['video' => $video, 'audio' => $audio];
    }
}
