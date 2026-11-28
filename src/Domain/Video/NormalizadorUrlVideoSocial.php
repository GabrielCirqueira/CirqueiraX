<?php

declare(strict_types=1);

namespace App\Domain\Video;

/**
 * Deixa links do Instagram e do Facebook num formato único: tira parâmetros de rastreamento,
 * troca m./web./mbasic. por www. e junta as variações de caminho do Instagram
 * (/reels/, /usuario/reel/) no endereço canônico do post.
 */
final class NormalizadorUrlVideoSocial
{
    private const string PADRAO_POST_INSTAGRAM = '#instagram\.com/(?:[A-Za-z0-9._]+/)?(p|reels?|tv)/([A-Za-z0-9_-]+)#i';
    private const string PADRAO_INDICE_CARROSSEL = '/[?&]img_index=(\d+)/i';
    private const string PADRAO_FACEBOOK = '#^https?://(?:www\.|m\.|web\.|mbasic\.|touch\.)?facebook\.com/#i';
    private const array PARAMETROS_FACEBOOK_UTEIS = ['v', 'id', 'story_fbid', 'fbid', 'set'];

    public static function ehLinkCompartilhadoInstagram(string $url): bool
    {
        return 1 === preg_match('#instagram\.com/share/#i', $url);
    }

    public static function ehInstagram(string $url): bool
    {
        return 1 === preg_match('#^https?://([a-z0-9-]+\.)?instagram\.com/#i', trim($url));
    }

    public static function ehFacebook(string $url): bool
    {
        return 1 === preg_match('#^https?://([a-z0-9-]+\.)?(facebook\.com|fb\.watch|fb\.com)/#i', trim($url));
    }

    public static function normalizar(string $url): string
    {
        $url = trim($url);

        if (self::ehInstagram($url)) {
            return self::normalizarInstagram($url);
        }

        if (self::ehFacebook($url)) {
            return self::normalizarFacebook($url);
        }

        return $url;
    }

    /**
     * Posição do vídeo num carrossel do Instagram (o link copiado de dentro do carrossel traz ?img_index=N).
     */
    public static function indiceCarrosselInstagram(string $url): ?int
    {
        if (!self::ehInstagram($url) || 1 !== preg_match(self::PADRAO_INDICE_CARROSSEL, $url, $m)) {
            return null;
        }

        $indice = (int) $m[1];

        return $indice > 0 ? $indice : null;
    }

    private static function normalizarInstagram(string $url): string
    {
        if (1 === preg_match(self::PADRAO_POST_INSTAGRAM, $url, $m)) {
            $tipo = strtolower($m[1]);
            $tipo = 'reels' === $tipo ? 'reel' : $tipo;

            $canonica = sprintf('https://www.instagram.com/%s/%s/', $tipo, $m[2]);
            $indice = self::indiceCarrosselInstagram($url);

            return null === $indice ? $canonica : $canonica.'?img_index='.$indice;
        }

        return self::semQuery($url);
    }

    private static function normalizarFacebook(string $url): string
    {
        $partes = parse_url($url);
        if (false === $partes || !isset($partes['host'], $partes['path'])) {
            return $url;
        }

        $base = (string) preg_replace(self::PADRAO_FACEBOOK, 'https://www.facebook.com/', self::semQuery($url));
        parse_str($partes['query'] ?? '', $parametros);
        $uteis = array_intersect_key($parametros, array_flip(self::PARAMETROS_FACEBOOK_UTEIS));

        return [] === $uteis ? $base : $base.'?'.http_build_query($uteis);
    }

    private static function semQuery(string $url): string
    {
        $limpa = preg_replace('/[?#].*$/', '', $url);

        return is_string($limpa) && '' !== $limpa ? $limpa : $url;
    }
}
