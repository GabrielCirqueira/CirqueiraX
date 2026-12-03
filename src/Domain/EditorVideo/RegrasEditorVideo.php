<?php

declare(strict_types=1);

namespace App\Domain\EditorVideo;

final class RegrasEditorVideo
{
    public const int TAMANHO_PARTE_BYTES = 4 * 1024 * 1024;
    public const int LIMITE_ARQUIVO_BYTES = 10 * 1024 * 1024 * 1024;
    public const int FOLGA_DISCO_BYTES = 2 * 1024 * 1024 * 1024;
    public const int VALIDADE_SESSAO_SEGUNDOS = 86_400;
    public const int MAXIMO_TRECHOS = 30;
    public const float DURACAO_MINIMA_TRECHO_SEGUNDOS = 0.2;
    public const array ROTACOES_PERMITIDAS = [0, 90, 180, 270];
    public const array VELOCIDADES_PERMITIDAS = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 3.0, 4.0];
    public const array PROPORCOES_PERMITIDAS = ['original', '16:9', '9:16', '1:1', '4:5'];
    public const array POSICOES_TEXTO_PERMITIDAS = ['topo', 'centro', 'rodape'];
    public const array RESOLUCOES_SAIDA_PERMITIDAS = ['original', '1080p', '720p', '480p'];
    public const array QUALIDADES_SAIDA_PERMITIDAS = ['alta', 'equilibrada', 'leve'];
    public const array ENQUADRAMENTOS_PERMITIDOS = ['preencher', 'desfocado', 'barras'];
    public const array CARIMBOS_DATA_PERMITIDOS = ['nenhum', 'data', 'data_hora'];
    public const array POSICOES_CARIMBO_PERMITIDAS = ['inf_dir', 'inf_esq', 'sup_dir', 'sup_esq'];
    public const array ALINHAMENTOS_TEXTO_PERMITIDOS = ['esquerda', 'centro', 'direita'];
    public const int MOLDURA_ESPESSURA_MAXIMA = 20;
    public const int OPACIDADE_TEXTO_MINIMA = 10;
    public const int OPACIDADE_TEXTO_MAXIMA = 100;
    public const int GANHO_EQUALIZADOR_MAXIMO_DB = 12;

    public const array MIMES_VIDEO_PERMITIDOS = [
        'video/mp4',
        'video/quicktime',
        'video/webm',
        'video/x-matroska',
        'video/x-msvideo',
        'video/3gpp',
        'video/x-m4v',
        'video/mpeg',
    ];

    public const array EXTENSOES_VIDEO_PERMITIDAS = [
        'mp4',
        'mov',
        'webm',
        'mkv',
        'avi',
        '3gp',
        'm4v',
    ];

    private const array MIMES_CONTEUDO_VIDEO = [
        'video/',
        'application/octet-stream',
        'application/mp4',
    ];

    public static function mimeOuNomePermitido(string $mime, string $nomeArquivo): bool
    {
        $mimeNormalizado = strtolower(trim($mime));
        if (in_array($mimeNormalizado, self::MIMES_VIDEO_PERMITIDOS, true)) {
            return true;
        }

        $extensao = strtolower(pathinfo($nomeArquivo, PATHINFO_EXTENSION));

        return in_array($extensao, self::EXTENSOES_VIDEO_PERMITIDAS, true);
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

    public static function sanitizarNomeBase(string $nome): string
    {
        $semExtensao = pathinfo(trim($nome), PATHINFO_FILENAME);
        $limpo = preg_replace('/[^\p{L}\p{N}_\-\s]+/u', '', $semExtensao);
        $compacto = is_string($limpo) ? trim((string) preg_replace('/\s+/', '_', $limpo), '_-') : '';

        return '' === $compacto ? 'video_editado' : mb_substr($compacto, 0, 120);
    }
}
