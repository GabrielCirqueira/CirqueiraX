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
    private const float ANGULO_VINHETA_MAXIMO = 1.25;
    private const int VOLUME_PADRAO = 100;
    private const float VELOCIDADE_PADRAO = 1.0;
    private const string FILTRO_SEPIA = 'colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131';
    private const string FILTRO_DIMENSOES_PARES = 'scale=trunc(iw/2)*2:trunc(ih/2)*2';
    private const array MAPA_PROPORCOES = [
        '16:9' => [16, 9],
        '9:16' => [9, 16],
        '1:1' => [1, 1],
        '4:5' => [4, 5],
    ];

    /**
     * @return list<string>
     */
    public function montarFiltrosVideo(AjustesEdicaoVideoDTO $ajustes, float $duracaoSaidaSegundos = 0.0): array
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

        if ($ajustes->vinheta > 0) {
            $angulo = round(($ajustes->vinheta / self::DIVISOR_PORCENTAGEM) * self::ANGULO_VINHETA_MAXIMO, 3);
            $filtros[] = sprintf('vignette=angle=%.3f', $angulo);
        }

        $filtros = [...$filtros, ...$this->montarFiltrosTransformacao($ajustes)];

        $filtroCrop = $this->montarFiltroProporcao($ajustes->proporcao);
        if (null !== $filtroCrop) {
            $filtros[] = $filtroCrop;
        }

        if (abs($ajustes->velocidade - self::VELOCIDADE_PADRAO) > 0.001) {
            $filtros[] = sprintf('setpts=PTS/%.4f', $ajustes->velocidade);
        }

        $filtros = [...$filtros, ...$this->montarFiltrosFade('fade', $ajustes, $duracaoSaidaSegundos)];
        $filtros[] = self::FILTRO_DIMENSOES_PARES;

        return $filtros;
    }

    /**
     * @return list<string>
     */
    public function montarFiltrosAudio(AjustesEdicaoVideoDTO $ajustes, float $duracaoSaidaSegundos = 0.0): array
    {
        $filtros = [];

        if ($ajustes->volume !== self::VOLUME_PADRAO) {
            $filtros[] = sprintf('volume=%.3f', $ajustes->volume / self::DIVISOR_PORCENTAGEM);
        }

        if (abs($ajustes->velocidade - self::VELOCIDADE_PADRAO) > 0.001) {
            $filtros[] = sprintf('atempo=%.4f', $ajustes->velocidade);
        }

        return [...$filtros, ...$this->montarFiltrosFade('afade', $ajustes, $duracaoSaidaSegundos)];
    }

    /**
     * @param list<TrechoEdicaoVideoDTO> $trechos
     *
     * @return array{filterComplex: string, mapVideo: string, mapAudio: ?string}
     */
    public function montarFilterComplexUnido(
        array $trechos,
        AjustesEdicaoVideoDTO $ajustes,
        bool $incluirAudio,
        float $duracaoSaidaSegundos = 0.0,
    ): array {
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

        $filtrosVideo = $this->montarFiltrosVideo($ajustes, $duracaoSaidaSegundos);
        $partes[] = sprintf('[vconcat]%s[vout]', implode(',', $filtrosVideo));

        if (!$incluirAudio) {
            return [
                'filterComplex' => implode(';', $partes),
                'mapVideo' => '[vout]',
                'mapAudio' => null,
            ];
        }

        $filtrosAudio = $this->montarFiltrosAudio($ajustes, $duracaoSaidaSegundos);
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

    private function montarFiltroProporcao(string $proporcao): ?string
    {
        if (!isset(self::MAPA_PROPORCOES[$proporcao])) {
            return null;
        }

        [$largura, $altura] = self::MAPA_PROPORCOES[$proporcao];

        return sprintf(
            'crop=w=min(iw\,ih*%d/%d):h=min(ih\,iw*%d/%d)',
            $largura,
            $altura,
            $altura,
            $largura,
        );
    }

    /**
     * @return list<string>
     */
    private function montarFiltrosFade(string $nomeFiltro, AjustesEdicaoVideoDTO $ajustes, float $duracaoSaidaSegundos): array
    {
        $filtros = [];

        if ($ajustes->fadeInSegundos > 0.05) {
            $duracaoIn = $duracaoSaidaSegundos > 0.0 ? min($ajustes->fadeInSegundos, $duracaoSaidaSegundos / 2.0) : $ajustes->fadeInSegundos;
            $filtros[] = sprintf('%s=t=in:st=0:d=%.2f', $nomeFiltro, $duracaoIn);
        }

        if ($ajustes->fadeOutSegundos > 0.05 && $duracaoSaidaSegundos > 0.2) {
            $duracaoOut = min($ajustes->fadeOutSegundos, $duracaoSaidaSegundos / 2.0);
            $inicioOut = max(0.0, $duracaoSaidaSegundos - $duracaoOut);
            $filtros[] = sprintf('%s=t=out:st=%.2f:d=%.2f', $nomeFiltro, $inicioOut, $duracaoOut);
        }

        return $filtros;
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
