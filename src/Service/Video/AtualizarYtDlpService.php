<?php

declare(strict_types=1);

namespace App\Service\Video;

use Psr\Log\LoggerInterface;
use Symfony\Component\Process\Process;

/**
 * Instagram, Facebook e TikTok mudam o site com frequência e o yt-dlp solta correções quase toda semana.
 * Esta atualização roda uma vez por dia, no ambiente próprio do yt-dlp criado na imagem (/opt/yt-dlp).
 */
final readonly class AtualizarYtDlpService
{
    private const string PIP_DO_YTDLP = '/opt/yt-dlp/bin/pip';
    private const int TIMEOUT_SEGUNDOS = 300;

    public function __construct(
        private LoggerInterface $logger,
    ) {
    }

    /**
     * @return array{antes: ?string, depois: ?string, atualizado: bool}
     */
    public function executar(): array
    {
        if (!is_executable(self::PIP_DO_YTDLP)) {
            return ['antes' => $this->versao(), 'depois' => $this->versao(), 'atualizado' => false];
        }

        $antes = $this->versao();
        $process = new Process([self::PIP_DO_YTDLP, 'install', '--no-cache-dir', '-U', 'yt-dlp[default]', 'curl_cffi']);
        $process->setTimeout(self::TIMEOUT_SEGUNDOS);
        $process->run();

        if (!$process->isSuccessful()) {
            $this->logger->warning('Não foi possível atualizar o yt-dlp.', ['erro' => mb_substr($process->getErrorOutput(), -500)]);

            return ['antes' => $antes, 'depois' => $antes, 'atualizado' => false];
        }

        $depois = $this->versao();
        if ($depois !== $antes) {
            $this->logger->info('yt-dlp atualizado.', ['antes' => $antes, 'depois' => $depois]);
        }

        return ['antes' => $antes, 'depois' => $depois, 'atualizado' => $depois !== $antes];
    }

    public function versao(): ?string
    {
        $process = new Process(['yt-dlp', '--version']);
        $process->setTimeout(30);
        $process->run();

        $versao = trim($process->getOutput());

        return $process->isSuccessful() && '' !== $versao ? $versao : null;
    }
}
