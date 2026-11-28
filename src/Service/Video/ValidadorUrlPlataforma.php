<?php

declare(strict_types=1);

namespace App\Service\Video;

final class ValidadorUrlPlataforma
{
    /** @var list<string> */
    private const array PADROES_SUPORTADOS = [
        '/^https?:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\/.+$/i',
        '/^https?:\/\/(www\.|m\.)?instagram\.com\/([A-Za-z0-9._]+\/)?(p|reel|reels|tv)\/[A-Za-z0-9_-]+/i',
        '/^https?:\/\/(www\.|m\.)?instagram\.com\/(share|stories)\/.+$/i',
        '/^https?:\/\/(www\.|m\.|web\.|mbasic\.|touch\.)?facebook\.com\/.+$/i',
        '/^https?:\/\/(www\.)?fb\.(watch|com)\/.+$/i',
        '/^https?:\/\/([a-z0-9-]+\.)?tiktok\.com\/.+$/i',
        '/^https?:\/\/(www\.)?x\.com\/.+\/status\/.+$/i',
        '/^https?:\/\/(www\.)?twitter\.com\/.+\/status\/.+$/i',
    ];

    public function ehUrlSuportada(string $url): bool
    {
        $urlLimpa = trim($url);
        if ('' === $urlLimpa) {
            return false;
        }

        foreach (self::PADROES_SUPORTADOS as $padrao) {
            if (1 === preg_match($padrao, $urlLimpa)) {
                return true;
            }
        }

        return false;
    }
}
