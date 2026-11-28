<?php

declare(strict_types=1);

namespace App\Domain\MediaItem;

/**
 * Regras do envio manual de fotos e vídeos, usadas pelo envio em partes e conferidas também no navegador.
 */
final class RegrasUploadManual
{
    public const int TAMANHO_PARTE_BYTES = 16 * 1024 * 1024;
    public const int LIMITE_ARQUIVO_BYTES = 10 * 1024 * 1024 * 1024;
    public const int FOLGA_DISCO_BYTES = 3 * 1024 * 1024 * 1024;
    public const int VALIDADE_SESSAO_SEGUNDOS = 86400;

    public const array MIMES_PERMITIDOS = [
        'image/png',
        'image/jpeg',
        'image/webp',
        'image/gif',
        'image/heic',
        'image/heif',
        'video/mp4',
        'video/webm',
        'video/quicktime',
        'video/x-msvideo',
        'video/mkv',
        'video/x-matroska',
        'video/3gpp',
    ];

    public const array EXTENSOES_POR_MIME = [
        'image/png' => 'png',
        'image/jpeg' => 'jpg',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
        'image/heic' => 'heic',
        'image/heif' => 'heif',
        'video/mp4' => 'mp4',
        'video/webm' => 'webm',
        'video/quicktime' => 'mov',
        'video/x-msvideo' => 'avi',
        'video/mkv' => 'mkv',
        'video/x-matroska' => 'mkv',
        'video/3gpp' => '3gp',
    ];

    public static function mimePermitido(string $mime): bool
    {
        return in_array(strtolower($mime), self::MIMES_PERMITIDOS, true);
    }

    /**
     * Conferência do conteúdo real, mais aberta que a lista acima: a detecção do servidor às vezes
     * devolve variações (video/x-m4v, image/x-png) para arquivos que estão certos.
     */
    public static function conteudoDeMidia(string $mimeReal): bool
    {
        return str_starts_with($mimeReal, 'image/') || str_starts_with($mimeReal, 'video/');
    }

    public static function extensaoDoMime(string $mime): string
    {
        return self::EXTENSOES_POR_MIME[strtolower($mime)] ?? 'bin';
    }

    public static function totalPartes(int $tamanhoBytes): int
    {
        return max(1, (int) ceil($tamanhoBytes / self::TAMANHO_PARTE_BYTES));
    }

    public static function tamanhoDaParte(int $indice, int $tamanhoBytes): int
    {
        $inicio = $indice * self::TAMANHO_PARTE_BYTES;

        return min(self::TAMANHO_PARTE_BYTES, $tamanhoBytes - $inicio);
    }
}
