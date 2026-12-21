<?php

declare(strict_types=1);

namespace App\Domain\LetraPainel;

use App\DataObject\LetraPainel\TituloVideoInterpretadoDTO;
use App\DataObject\LetraPainel\VarianteBuscaLetraDTO;
use App\Enum\VersaoAlteradaMusica;
use Normalizer;

final readonly class InterpretadorTituloVideo
{
    private const string PADRAO_SIMBOLOS = '/[\x{1F000}-\x{1FFFF}\x{2600}-\x{27BF}\x{FE0F}]/u';
    private const string PADRAO_VERSAO_LENTA = '/\b(?:slowed|slowdown|slow\s+down|slow\s*\+\s*reverb|slow\s*(?:and|n|&)\s*reverb|daycore)\b/iu';
    private const string PADRAO_VERSAO_RAPIDA = '/\b(?:sped\s*up|speed(?:ed)?\s*up|speedup|nightcore|fast\s+version)\b/iu';
    private const string PADRAO_RUIDO = 'slowed|slow|sped|speed|reverb|nightcore|lyrics?|letra|legendado|tradu[cç][aã]o|official|oficial|audio|áudio|video|vídeo|visuali[sz]er|bass(?:\s*boosted)?|8d|tiktok|best\s+part|looped?|perfectly|hq|hd|4k|clipe';
    private const string PADRAO_CORTE_APOS_SEPARADOR = '/\s+(?:\/\/|\|)\s+.*\b(?:slowed|sped|speed|reverb|lyrics?|nightcore|official|audio|video)\b.*$/iu';
    private const string PADRAO_CORTE_FINAL = '/[\s\-–—~:]*\b(?:(?:perfectly|ultra|super|extremely)\s+)?(?:slowed|sped\s*up|speed(?:ed)?\s*up|nightcore|slow\s+down)\b.*$/iu';
    private const string PADRAO_LYRICS_FINAL = '/\s+(?:\+\s*)?lyrics?\s*$/iu';
    private const string PADRAO_SEPARADOR_ARTISTA = '/^(.{1,120}?)\s+[-–—]\s+(.{1,200})$/u';
    private const string PADRAO_CANAL_SUFIXO = '/\s*(?:-\s*topic|vevo|official|oficial)\s*$/iu';
    private const string PADRAO_FEAT_FINAL = '/\s+(?:ft|feat)\.?\s+.*$/iu';
    private const string PADRAO_PONTUACAO_BORDAS = '/^[\s\-–—~:|.]+|[\s\-–—~:|.]+$/u';

    public function interpretar(string $titulo, string $canal): TituloVideoInterpretadoDTO
    {
        $normalizado = $this->normalizar($titulo);

        $limpo = $this->limpar($normalizado) ?: $normalizado;

        return new TituloVideoInterpretadoDTO($this->variantes($limpo, $canal), $this->detectarVersao($normalizado), 1 === preg_match(self::PADRAO_SEPARADOR_ARTISTA, $limpo));
    }

    private function normalizar(string $texto): string
    {
        $unificado = Normalizer::normalize($texto, Normalizer::FORM_KC);
        $semSimbolos = (string) preg_replace(self::PADRAO_SIMBOLOS, ' ', false === $unificado ? $texto : $unificado);

        return trim((string) preg_replace('/\s+/u', ' ', $semSimbolos));
    }

    private function detectarVersao(string $titulo): ?VersaoAlteradaMusica
    {
        if (1 === preg_match(self::PADRAO_VERSAO_LENTA, $titulo)) {
            return VersaoAlteradaMusica::MaisLenta;
        }

        return 1 === preg_match(self::PADRAO_VERSAO_RAPIDA, $titulo) ? VersaoAlteradaMusica::MaisRapida : null;
    }

    private function limpar(string $titulo): string
    {
        $limpo = (string) preg_replace(self::PADRAO_CORTE_APOS_SEPARADOR, '', $titulo);
        $limpo = (string) preg_replace('/\s*[(\[{][^)\]}]*\b(?:'.self::PADRAO_RUIDO.')\b[^)\]}]*[)\]}]/iu', '', $limpo);
        $limpo = (string) preg_replace(self::PADRAO_CORTE_FINAL, '', $limpo);
        $limpo = (string) preg_replace(self::PADRAO_LYRICS_FINAL, '', $limpo);

        return trim((string) preg_replace(self::PADRAO_PONTUACAO_BORDAS, '', $limpo));
    }

    /**
     * @return list<VarianteBuscaLetraDTO>
     */
    private function variantes(string $limpo, string $canal): array
    {
        if (1 === preg_match(self::PADRAO_SEPARADOR_ARTISTA, $limpo, $partes)) {
            return [
                new VarianteBuscaLetraDTO($this->semFeat($partes[2]), trim($partes[1])),
                new VarianteBuscaLetraDTO($this->semFeat($partes[1]), trim($partes[2])),
            ];
        }

        $artistaCanal = trim((string) preg_replace(self::PADRAO_CANAL_SUFIXO, '', $canal));

        return [
            new VarianteBuscaLetraDTO($this->semFeat($limpo), $artistaCanal),
            new VarianteBuscaLetraDTO($this->semFeat($limpo), ''),
        ];
    }

    private function semFeat(string $titulo): string
    {
        $limpo = trim((string) preg_replace(self::PADRAO_FEAT_FINAL, '', $titulo));

        return '' === $limpo ? trim($titulo) : $limpo;
    }
}
