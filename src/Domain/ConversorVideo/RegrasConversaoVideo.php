<?php

declare(strict_types=1);

namespace App\Domain\ConversorVideo;

use App\Enum\AcaoConversaoVideo;
use App\Enum\FormatoSaidaVideo;

final class RegrasConversaoVideo
{
    public const int TAMANHO_PARTE_BYTES = 4 * 1024 * 1024;
    public const int LIMITE_ARQUIVO_BYTES = 3 * 1024 * 1024 * 1024;
    public const int FOLGA_DISCO_BYTES = 2 * 1024 * 1024 * 1024;
    public const int VALIDADE_SEGUNDOS = 43_200;
    public const int LIMITE_GIF_SEGUNDOS = 120;
    public const int BITRATE_VIDEO_MINIMO_KBPS = 80;
    public const float APROVEITAMENTO_TAMANHO_ALVO = 0.95;
    public const float DURACAO_MINIMA_CORTE_SEGUNDOS = 0.5;
    public const float TOLERANCIA_DURACAO_SEGUNDOS = 0.5;
    public const int BITRATE_AUDIO_ALVO_PADRAO_KBPS = 128;
    public const int BITRATE_AUDIO_ALVO_BAIXO_KBPS = 96;
    public const int BITRATE_AUDIO_ALVO_MINIMO_KBPS = 64;
    public const int LIMIAR_TOTAL_BAIXO_KBPS = 700;
    public const int LIMIAR_TOTAL_MINIMO_KBPS = 300;
    private const string NOME_BASE_PADRAO = 'video';
    private const int TAMANHO_MAXIMO_NOME_BASE = 120;

    public const array EXTENSOES_PERMITIDAS = [
        'mp4', 'mov', 'webm', 'mkv', 'avi', '3gp', 'm4v', 'mpeg', 'mpg', 'wmv', 'flv', 'ts', 'mts', 'm2ts',
    ];

    private const array MIMES_CONTEUDO_VIDEO = [
        'video/',
        'application/octet-stream',
        'application/mp4',
    ];

    private const array CODECS_VIDEO_MP4 = ['h264', 'hevc', 'mpeg4', 'av1'];
    private const array CODECS_AUDIO_MP4 = ['aac', 'mp3', 'ac3', 'eac3', 'alac'];
    private const array CODECS_VIDEO_WEBM = ['vp8', 'vp9', 'av1'];
    private const array CODECS_AUDIO_WEBM = ['opus', 'vorbis'];

    public static function mimeOuNomePermitido(string $mime, string $nomeArquivo): bool
    {
        if (str_starts_with(strtolower(trim($mime)), 'video/')) {
            return true;
        }

        return in_array(strtolower(pathinfo($nomeArquivo, PATHINFO_EXTENSION)), self::EXTENSOES_PERMITIDAS, true);
    }

    public static function conteudoDeVideo(string $mimeReal): bool
    {
        $mimeNormalizado = strtolower(trim($mimeReal));
        foreach (self::MIMES_CONTEUDO_VIDEO as $prefixo) {
            if (str_starts_with($mimeNormalizado, $prefixo)) {
                return true;
            }
        }

        return false;
    }

    public static function totalDePartes(int $tamanhoBytes): int
    {
        return max(1, (int) ceil($tamanhoBytes / self::TAMANHO_PARTE_BYTES));
    }

    public static function tamanhoDaParte(int $indice, int $tamanhoBytes): int
    {
        $restante = $tamanhoBytes - ($indice * self::TAMANHO_PARTE_BYTES);

        return max(0, min(self::TAMANHO_PARTE_BYTES, $restante));
    }

    public static function nomeArquivoSaida(string $nomeOriginal, AcaoConversaoVideo $acao, FormatoSaidaVideo $formato): string
    {
        return self::sanitizarNomeBase($nomeOriginal).$acao->sufixoNomeArquivo().'.'.$formato->extensao();
    }

    public static function sanitizarNomeBase(string $nome): string
    {
        $semExtensao = pathinfo(trim($nome), PATHINFO_FILENAME);
        $limpo = preg_replace('/[^\p{L}\p{N}_\-\s]+/u', '', $semExtensao);
        $compacto = is_string($limpo) ? trim((string) preg_replace('/\s+/', '_', $limpo), '_-') : '';

        return '' === $compacto ? self::NOME_BASE_PADRAO : mb_substr($compacto, 0, self::TAMANHO_MAXIMO_NOME_BASE);
    }

    public static function remuxPossivel(FormatoSaidaVideo $formato, string $codecVideo, ?string $codecAudio, bool $semAudio): bool
    {
        $audioCompativel = $semAudio || null === $codecAudio || self::audioCompativelComContainer($formato, $codecAudio);

        return $audioCompativel && self::videoCompativelComContainer($formato, $codecVideo);
    }

    public static function audioCopiavel(FormatoSaidaVideo $formato, ?string $codecAudio): bool
    {
        return null !== $codecAudio && self::audioCompativelComContainer($formato, $codecAudio);
    }

    public static function bitrateTotalAlvoKbps(int $tamanhoAlvoMb, float $duracaoSegundos): float
    {
        $bits = $tamanhoAlvoMb * 1024 * 1024 * 8 * self::APROVEITAMENTO_TAMANHO_ALVO;

        return $bits / max(0.1, $duracaoSegundos) / 1000;
    }

    public static function bitrateAudioAlvoKbps(float $bitrateTotalKbps, bool $temAudio): int
    {
        if (!$temAudio) {
            return 0;
        }
        if ($bitrateTotalKbps < self::LIMIAR_TOTAL_MINIMO_KBPS) {
            return self::BITRATE_AUDIO_ALVO_MINIMO_KBPS;
        }
        if ($bitrateTotalKbps < self::LIMIAR_TOTAL_BAIXO_KBPS) {
            return self::BITRATE_AUDIO_ALVO_BAIXO_KBPS;
        }

        return self::BITRATE_AUDIO_ALVO_PADRAO_KBPS;
    }

    private static function videoCompativelComContainer(FormatoSaidaVideo $formato, string $codecVideo): bool
    {
        return match (true) {
            $formato->isWebm() => in_array($codecVideo, self::CODECS_VIDEO_WEBM, true),
            $formato->isMp4OuMov() => in_array($codecVideo, self::CODECS_VIDEO_MP4, true),
            default => true,
        };
    }

    private static function audioCompativelComContainer(FormatoSaidaVideo $formato, string $codecAudio): bool
    {
        return match (true) {
            $formato->isWebm() => in_array($codecAudio, self::CODECS_AUDIO_WEBM, true),
            $formato->isMp4OuMov() => in_array($codecAudio, self::CODECS_AUDIO_MP4, true),
            default => true,
        };
    }
}
