<?php

declare(strict_types=1);

namespace App\Domain\EditorVideo;

use App\DataObject\EditorVideo\AjustesEdicaoVideoDTO;
use App\DataObject\EditorVideo\PerfilCorVideoDTO;
use App\DataObject\EditorVideo\TrechoEdicaoVideoDTO;

final class MontadorFiltroFfmpegVideo
{
    private const float DIVISOR_BRILHO = 120.0;
    private const float DIVISOR_EXPOSICAO = 160.0;
    private const float BRILHO_FATOR_MINIMO = 0.2;
    private const float BRILHO_FATOR_MAXIMO = 2.4;
    private const float DIVISOR_PORCENTAGEM = 100.0;
    private const float CONTRASTE_MINIMO = 0.2;
    private const float CONTRASTE_MAXIMO = 2.0;
    private const float SATURACAO_MINIMA = 0.0;
    private const float SATURACAO_MAXIMA = 2.0;
    private const float NITIDEZ_MAXIMA = 1.5;
    private const float DESFOQUE_MAXIMO = 8.0;
    private const float ANGULO_VINHETA_MAXIMO = 1.25;
    private const int VOLUME_PADRAO = 100;
    private const float VELOCIDADE_PADRAO = 1.0;
    private const string FILTRO_SEPIA = 'colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131';
    private const string FILTRO_NORMALIZAR_SAIDA_SDR = 'scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709,format=yuv420p';
    private const array MAPA_PROPORCOES = [
        '16:9' => [16, 9],
        '9:16' => [9, 16],
        '1:1' => [1, 1],
        '4:5' => [4, 5],
    ];
    private const array MAPA_RESOLUCOES = [
        '1080p' => 1080,
        '720p' => 720,
        '480p' => 480,
    ];
    private const array MAPA_CRF_QUALIDADE = [
        'alta' => '18',
        'equilibrada' => '21',
        'leve' => '26',
    ];

    public function __construct(
        private readonly string $projectDir = '',
    ) {
    }

    public function crfParaQualidade(string $qualidade): string
    {
        return self::MAPA_CRF_QUALIDADE[$qualidade] ?? '21';
    }

    /**
     * @return list<string>
     */
    public function montarFiltrosConversaoCorSdr(?PerfilCorVideoDTO $perfilCor): array
    {
        if (null === $perfilCor) {
            return [];
        }

        if ($perfilCor->isHdr()) {
            return [
                sprintf(
                    'setparams=color_primaries=bt2020:color_trc=%s:colorspace=bt2020nc:range=%s',
                    $perfilCor->transferenciaHdrFfmpeg(),
                    $perfilCor->faixaEntradaFfmpeg(),
                ),
                'zscale=t=linear:npl=100',
                'format=gbrpf32le',
                'zscale=p=bt709',
                'tonemap=tonemap=hable:desat=0',
                'zscale=t=bt709:m=bt709:r=tv',
                'format=yuv420p',
            ];
        }

        if ($perfilCor->isGamaAmpla()) {
            return [
                sprintf(
                    'setparams=color_primaries=bt2020:color_trc=bt709:colorspace=bt2020nc:range=%s',
                    $perfilCor->faixaEntradaFfmpeg(),
                ),
                'zscale=p=bt709:t=bt709:m=bt709:r=tv',
                'format=yuv420p',
            ];
        }

        return [];
    }

    /**
     * @return list<string>
     */
    public function montarFiltrosVideo(
        AjustesEdicaoVideoDTO $ajustes,
        float $duracaoSaidaSegundos = 0.0,
        ?PerfilCorVideoDTO $perfilCor = null,
    ): array {
        $filtros = $this->montarFiltrosConversaoCorSdr($perfilCor);

        $filtroBrilhoExposicao = $this->montarFiltroBrilhoExposicao($ajustes);
        if (null !== $filtroBrilhoExposicao) {
            $filtros[] = $filtroBrilhoExposicao;
        }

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

        if ($ajustes->desfoque > 0) {
            $raio = max(1, (int) round(($ajustes->desfoque / self::DIVISOR_PORCENTAGEM) * self::DESFOQUE_MAXIMO));
            $filtros[] = sprintf('boxblur=%d:1', $raio);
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

        if ($ajustes->zoom > 100) {
            $fator = round($ajustes->zoom / self::DIVISOR_PORCENTAGEM, 4);
            $filtros[] = sprintf('crop=w=iw/%.4f:h=ih/%.4f', $fator, $fator);
        }

        $filtroResolucao = $this->montarFiltroResolucao($ajustes->resolucaoSaida);
        if (null !== $filtroResolucao) {
            $filtros[] = $filtroResolucao;
        }

        $filtroTexto = $this->montarFiltroTexto($ajustes);
        if (null !== $filtroTexto) {
            $filtros[] = $filtroTexto;
        }

        if (abs($ajustes->velocidade - self::VELOCIDADE_PADRAO) > 0.001) {
            $filtros[] = sprintf('setpts=PTS/%.4f', $ajustes->velocidade);
        }

        $filtros = [...$filtros, ...$this->montarFiltrosFade('fade', $ajustes, $duracaoSaidaSegundos)];
        $filtros[] = self::FILTRO_NORMALIZAR_SAIDA_SDR;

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
            $filtros = [...$filtros, ...$this->montarFiltrosAtempo($ajustes->velocidade)];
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
        ?PerfilCorVideoDTO $perfilCor = null,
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

        $filtrosVideo = $this->montarFiltrosVideo($ajustes, $duracaoSaidaSegundos, $perfilCor);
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

    /**
     * @return list<string>
     */
    private function montarFiltrosAtempo(float $velocidade): array
    {
        $filtros = [];
        $restante = max(0.25, min(4.0, $velocidade));

        while ($restante > 2.001) {
            $filtros[] = 'atempo=2.0000';
            $restante /= 2.0;
        }
        while ($restante < 0.499) {
            $filtros[] = 'atempo=0.5000';
            $restante /= 0.5;
        }
        if (abs($restante - 1.0) > 0.001) {
            $filtros[] = sprintf('atempo=%.4f', $restante);
        }

        return $filtros;
    }

    private function montarFiltroBrilhoExposicao(AjustesEdicaoVideoDTO $ajustes): ?string
    {
        if (0 === $ajustes->brilho && 0 === $ajustes->exposicao) {
            return null;
        }

        $fator = max(
            self::BRILHO_FATOR_MINIMO,
            min(
                self::BRILHO_FATOR_MAXIMO,
                1.0 + ($ajustes->brilho / self::DIVISOR_BRILHO) + ($ajustes->exposicao / self::DIVISOR_EXPOSICAO),
            ),
        );

        if (abs($fator - 1.0) < 0.001) {
            return null;
        }

        return sprintf(
            "lutrgb=r='clip(val*%.3f,0,255)':g='clip(val*%.3f,0,255)':b='clip(val*%.3f,0,255)'",
            $fator,
            $fator,
            $fator,
        );
    }

    private function montarFiltroEq(AjustesEdicaoVideoDTO $ajustes): ?string
    {
        $parametros = [];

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

    private function montarFiltroResolucao(string $resolucao): ?string
    {
        if (!isset(self::MAPA_RESOLUCOES[$resolucao])) {
            return null;
        }

        $alturaMaxima = self::MAPA_RESOLUCOES[$resolucao];

        return sprintf("scale=-2:'min(ih,%d)'", $alturaMaxima);
    }

    private function montarFiltroTexto(AjustesEdicaoVideoDTO $ajustes): ?string
    {
        $texto = trim($ajustes->textoSobreposicao);
        if ('' === $texto) {
            return null;
        }

        $caminhoFonte = $this->resolverCaminhoFonte();
        if (null === $caminhoFonte) {
            return null;
        }

        $textoEscapado = str_replace(
            ['\\', ':', "'", '%', ',', ';'],
            ['\\\\', '\\:', "\\'", '\\%', '\\,', '\\;'],
            $texto,
        );
        $fonteEscapada = str_replace(['\\', ':'], ['\\\\', '\\:'], $caminhoFonte);
        $corHex = ltrim($ajustes->corTexto, '#');

        $expressaoY = match ($ajustes->posicaoTexto) {
            'topo' => 'h*0.08',
            'centro' => '(h-text_h)/2',
            default => 'h-text_h-(h*0.08)',
        };

        $parametros = [
            sprintf("fontfile='%s'", $fonteEscapada),
            sprintf("text='%s'", $textoEscapado),
            sprintf('fontsize=%d', max(18, min(72, $ajustes->tamanhoTexto))),
            sprintf('fontcolor=0x%s', $corHex),
            'x=(w-text_w)/2',
            sprintf('y=%s', $expressaoY),
            'shadowcolor=black@0.65',
            'shadowx=2',
            'shadowy=2',
        ];

        if ($ajustes->fundoTexto) {
            $parametros[] = 'box=1';
            $parametros[] = 'boxcolor=black@0.55';
            $parametros[] = 'boxborderw=14';
        }

        return 'drawtext='.implode(':', $parametros);
    }

    private function resolverCaminhoFonte(): ?string
    {
        $candidatos = [
            rtrim($this->projectDir, '/').'/public/build/pdfjs/standard_fonts/LiberationSans-Bold.ttf',
            rtrim($this->projectDir, '/').'/node_modules/pdfjs-dist/standard_fonts/LiberationSans-Bold.ttf',
            '/usr/share/fonts/ttf-dejavu/DejaVuSans-Bold.ttf',
        ];

        foreach ($candidatos as $caminho) {
            if (is_file($caminho)) {
                return $caminho;
            }
        }

        return null;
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
