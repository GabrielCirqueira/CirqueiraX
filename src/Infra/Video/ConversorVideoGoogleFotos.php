<?php

declare(strict_types=1);

namespace App\Infra\Video;

use Psr\Log\LoggerInterface;
use Symfony\Component\Process\Process;

/**
 * O Google Fotos recusa alguns formatos de vídeo (WEBM, OGV, FLV...) com "There was an error while trying
 * to create this media item". Para esses, gera uma cópia temporária em MP4 (H.264 + AAC) só para o envio;
 * o arquivo original continua igual na pasta.
 */
final readonly class ConversorVideoGoogleFotos
{
    /** Formatos de vídeo que o Google Fotos aceita, segundo a documentação dele. */
    private const array EXTENSOES_ACEITAS = ['3gp', '3g2', 'asf', 'avi', 'divx', 'm2t', 'm2ts', 'm4v', 'mkv', 'mmv', 'mod', 'mov', 'mp4', 'mpg', 'mpeg', 'mts', 'tod', 'wmv'];
    private const int TIMEOUT_SEGUNDOS = 3600;
    private const string PREFIXO_COPIA = 'cirqueirax_gfotos_';

    public function __construct(
        private LoggerInterface $logger,
    ) {
    }

    public function precisaConverter(string $caminhoArquivo, string $mimeType): bool
    {
        $extensao = strtolower(pathinfo($caminhoArquivo, PATHINFO_EXTENSION));

        return str_starts_with($mimeType, 'video/') && !in_array($extensao, self::EXTENSOES_ACEITAS, true);
    }

    /**
     * Devolve o caminho da cópia em MP4, ou null se a conversão falhar.
     * O creation_time vai com o horário nominal, do mesmo jeito que o AplicarMetadataArquivoService grava.
     */
    public function converterParaMp4(string $caminhoArquivo, \DateTimeImmutable $dataCaptura): ?string
    {
        $caminhoCopia = sprintf('%s/%s%s.mp4', sys_get_temp_dir(), self::PREFIXO_COPIA, bin2hex(random_bytes(6)));
        $creationTime = $dataCaptura->setTimezone(new \DateTimeZone('America/Sao_Paulo'))->format('Y-m-d\TH:i:s\Z');

        $process = new Process([
            'ffmpeg', '-y', '-v', 'error', '-i', $caminhoArquivo,
            '-map', '0:v:0', '-map', '0:a:0?',
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '192k',
            '-movflags', '+faststart',
            '-metadata', 'creation_time='.$creationTime,
            $caminhoCopia,
        ]);
        $process->setTimeout(self::TIMEOUT_SEGUNDOS);
        $process->run();

        if ($process->isSuccessful() && is_file($caminhoCopia) && filesize($caminhoCopia) > 0) {
            return $caminhoCopia;
        }

        $this->logger->warning('Não foi possível converter o vídeo para MP4 antes do envio ao Google Fotos.', [
            'arquivo' => $caminhoArquivo,
            'erro' => mb_substr($process->getErrorOutput(), -500),
        ]);
        if (is_file($caminhoCopia)) {
            unlink($caminhoCopia);
        }

        return null;
    }
}
