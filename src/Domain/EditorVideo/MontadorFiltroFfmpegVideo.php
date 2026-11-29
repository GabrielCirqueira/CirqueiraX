<?php

declare(strict_types=1);

namespace App\Domain\EditorVideo;

use App\DataObject\EditorVideo\AjustesEdicaoVideoDTO;
use App\DataObject\EditorVideo\TrechoEdicaoVideoDTO;

final class MontadorFiltroFfmpegVideo
{
    private const float DIVISOR_BRILHO = 250.0;
    private const float DIVISOR_PORCENTAGEM = 100.0;
    private const float CONTRASTE_MINIMO = 0.2;
    private const float CONTRASTE_MAXIMO = 2.0;
    private const float SATURACAO_MINIMA = 0.0;
    private const float SATURACAO_MAXIMA = 2.0;
    private const float GAMA_MINIMA = 0.5;
    private const float GAMA_MAXIMA = 2.0;
    private const float NITIDEZ_MAXIMA = 1.5;
    private const int VOLUME_PADRAO = 100;
    private const float VELOCIDADE_PADRAO = 1.0;
    private const string FILTRO_SEPIA = 'colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131';
    private const string FILTRO_DIMENSOES_PARES = 'scale=trunc(iw/2)*2:trunc(ih/2)*2';

    /**
     * @return list<string>
     */
    public function montarFiltrosVideo(AjustesEdicaoVideoDTO $ajustes): array
    {
        $filtros = [];

        $filtroEq = $this->montarFiltroEq($ajustes);
        if (null !== $filtroEq) {
            $filtros[] = $filtroEq;
        }

        if (0 !== $ajustes->matiz) {
            $filtros[] = sprintf('hue=h=%d', $ajustes->matiz);
        }

        if ($ajustes->sepia && !$ajustes->pretoEBranco) {
            $filtros[] = self::FILTRO_SEPIA;
        }

        if ($ajustes->nitidez > 0) {
            $forca = round(($ajustes->nitidez / self::DIVISOR_PORCENTAGEM) * self::NITIDEZ_MAXIMA, 3);
            $filtros[] = sprintf('unsharp=5:5:%.3f:5:5:0.0', $forca);
        }

        $filtros = [...$filtros, ...$this->montarFiltrosTransformacao($ajustes)];

        if (abs($ajustes->velocidade - self::VELOCIDADE_PADRAO) > 0.001) {
            $filtros[] = sprintf('setpts=PTS/%.4f', $ajustes->velocidade);
        }

        $filtros[] = self::FILTRO_DIMENSOES_PARES;

        return $filtros;
    }

    /**
     * @return list<string>
     */
    public function montarFiltrosAudio(AjustesEdicaoVideoDTO $ajustes): array
    {
        $filtros = [];

        if ($ajustes->volume !== self::VOLUME_PADRAO) {
            $filtros[] = sprintf('volume=%.3f', $ajustes->volume / self::DIVISOR_PORCENTAGEM);
        }

        if (abs($ajustes->velocidade - self::VELOCIDADE_PADRAO) > 0.001) {
            $filtros[] = sprintf('atempo=%.4f', $ajustes->velocidade);
        }

        return $filtros;
    }

    /**
     * @param list<TrechoEdicaoVideoDTO> $trechos
     *
     * @return array{filterComplex: string, mapVideo: string, mapAudio: ?string}
     */
    public function montarFilterComplexUnido(array $trechos, AjustesEdicaoVideoDTO $ajustes, bool $incluirAudio): array
    {
        $partes = [];
        $entradasConcat = [];

        foreach ($trechos as $indice => $trecho) {
            $partes[] = sprintf(
                '[0:v]trim=start=%.3f:end=%.3f,setpts=PTS-STARTPTS[v%d]',
                $trecho->inicioSegundos,
                $trecho->fimSegundos,
                $indice,
            );
            $entradasConcat[] = sprintf('[v%d]', $indice);

            if ($incluirAudio) {
                $partes[] = sprintf(
                    '[0:a]atrim=start=%.3f:end=%.3f,asetpts=PTS-STARTPTS[a%d]',
                    $trecho->inicioSegundos,
                    $trecho->fimSegundos,
                    $indice,
                );
                $entradasConcat[] = sprintf('[a%d]', $indice);
            }
        }

        $quantidade = count($trechos);
        $saidasConcat = $incluirAudio ? '[vconcat][aconcat]' : '[vconcat]';
        $partes[] = sprintf(
            '%sconcat=n=%d:v=1:a=%d%s',
            implode('', $entradasConcat),
            $quantidade,
            $incluirAudio ? 1 : 0,
            $saidasConcat,
        );

        $filtrosVideo = $this->montarFiltrosVideo($ajustes);
        $partes[] = sprintf('[vconcat]%s[vout]', implode(',', $filtrosVideo));

        if (!$incluirAudio) {
            return [
                'filterComplex' => implode(';', $partes),
                'mapVideo' => '[vout]',
                'mapAudio' => null,
            ];
        }

        $filtrosAudio = $this->montarFiltrosAudio($ajustes);
        if ([] === $filtrosAudio) {
            return [
                'filterComplex' => implode(';', $partes),
                'mapVideo' => '[vout]',
                'mapAudio' => '[aconcat]',
            ];
        }

        $partes[] = sprintf('[aconcat]%s[aout]', implode(',', $filtrosAudio));

        return [
            'filterComplex' => implode(';', $partes),
            'mapVideo' => '[vout]',
            'mapAudio' => '[aout]',
        ];
    }

    private function montarFiltroEq(AjustesEdicaoVideoDTO $ajustes): ?string
    {
        $parametros = [];

        if (0 !== $ajustes->brilho) {
            $parametros[] = sprintf('brightness=%.3f', $ajustes->brilho / self::DIVISOR_BRILHO);
        }

        if (0 !== $ajustes->contraste) {
            $contraste = max(self::CONTRASTE_MINIMO, min(self::CONTRASTE_MAXIMO, 1.0 + ($ajustes->contraste / self::DIVISOR_PORCENTAGEM)));
            $parametros[] = sprintf('contrast=%.3f', $contraste);
        }

        if ($ajustes->pretoEBranco) {
            $parametros[] = 'saturation=0.000';
        }

        if (!$ajustes->pretoEBranco && 0 !== $ajustes->saturacao) {
            $saturacao = max(self::SATURACAO_MINIMA, min(self::SATURACAO_MAXIMA, 1.0 + ($ajustes->saturacao / self::DIVISOR_PORCENTAGEM)));
            $parametros[] = sprintf('saturation=%.3f', $saturacao);
        }

        if (0 !== $ajustes->exposicao) {
            $gama = max(self::GAMA_MINIMA, min(self::GAMA_MAXIMA, 2.0 ** ($ajustes->exposicao / self::DIVISOR_PORCENTAGEM)));
            $parametros[] = sprintf('gamma=%.3f', $gama);
        }

        if ([] === $parametros) {
            return null;
        }

        return 'eq='.implode(':', $parametros);
    }

    /**
     * @return list<string>
     */
    private function montarFiltrosTransformacao(AjustesEdicaoVideoDTO $ajustes): array
    {
        $filtros = [];

        if (90 === $ajustes->rotacao) {
            $filtros[] = 'transpose=1';
        }
        if (180 === $ajustes->rotacao) {
            $filtros[] = 'transpose=2';
            $filtros[] = 'transpose=2';
        }
        if (270 === $ajustes->rotacao) {
            $filtros[] = 'transpose=2';
        }
        if ($ajustes->espelharHorizontal) {
            $filtros[] = 'hflip';
        }
        if ($ajustes->espelharVertical) {
            $filtros[] = 'vflip';
        }

        return $filtros;
    }
}
