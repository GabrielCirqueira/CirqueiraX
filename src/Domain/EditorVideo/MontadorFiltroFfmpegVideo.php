<?php

declare(strict_types=1);

namespace App\Domain\EditorVideo;

use App\DataObject\EditorVideo\AjustesEdicaoVideoDTO;
use App\DataObject\EditorVideo\PerfilCorVideoDTO;
use App\DataObject\EditorVideo\TrechoEdicaoVideoDTO;

final class MontadorFiltroFfmpegVideo
{
    private const int LADO_MAXIMO_PREVIA_COR = 854;
    private const float DIVISOR_BRILHO = 120.0;
    private const float DIVISOR_EXPOSICAO = 160.0;
    private const float BRILHO_FATOR_MINIMO = 0.2;
    private const float BRILHO_FATOR_MAXIMO = 2.4;
    private const float DIVISOR_PORCENTAGEM = 100.0;
    private const float CONTRASTE_MINIMO = 0.2;
    private const float MEIO_CANAL_RGB = 127.5;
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
    private const float TEMPERATURA_VERMELHO = 0.15;
    private const float TEMPERATURA_VERDE = 0.03;
    private const float TEMPERATURA_AZUL = 0.15;
    private const float TONALIDADE_VERMELHO_AZUL = 0.06;
    private const float TONALIDADE_VERDE = 0.10;
    private const int CLARIDADE_MAXIMA_DESBOTAR = 70;
    private const float GRANULACAO_MAXIMA = 35.0;
    private const float OPACIDADE_MAXIMA_LINHAS = 0.5;
    private const int LINHAS_TV_POR_ALTURA = 180;
    private const int REDUCAO_FUNDO_DESFOCADO = 8;
    private const string DESFOQUE_FUNDO = 'boxblur=6:2';
    private const string FILTRO_ESTABILIZAR = 'deshake';
    private const string FILTRO_REDUZIR_RUIDO = 'afftdn=nf=-25';
    private const string FILTRO_REALCAR_VOZ = 'highpass=f=90,lowpass=f=9000,acompressor=threshold=0.089:ratio=3:attack=20:release=250';
    private const string FILTRO_NORMALIZAR_VOLUME = 'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000';
    private const string COR_CARIMBO = '0xFFB547';
    private const string FILTRO_INVERTER_CORES = 'negate';
    private const float DIVISOR_MOLDURA = 200.0;
    private const float OPACIDADE_SOMBRA_TEXTO = 0.65;
    private const float OPACIDADE_FUNDO_TEXTO = 0.55;
    private const string MARGEM_LATERAL_TEXTO = 'w*0.05';
    private const string APOSTROFO_TIPOGRAFICO = '’';
    private const string FORMATO_CARIMBO_DATA = 'd/m/Y';
    private const string FORMATO_CARIMBO_DATA_HORA = 'd/m/Y H:i';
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
    public function montarFiltrosPreviaCor(PerfilCorVideoDTO $perfilCor): array
    {
        $conversao = $this->montarFiltrosConversaoCorSdr($perfilCor);
        $reducao = sprintf(
            'zscale=w=\'trunc(iw*min(1,%1$d/max(iw,ih))/2)*2\':h=\'trunc(ih*min(1,%1$d/max(iw,ih))/2)*2\':f=bilinear',
            self::LADO_MAXIMO_PREVIA_COR,
        );

        if ([] === $conversao) {
            return [$reducao, self::FILTRO_NORMALIZAR_SAIDA_SDR];
        }

        return [$conversao[0], $reducao, ...array_slice($conversao, 1), self::FILTRO_NORMALIZAR_SAIDA_SDR];
    }

    /**
     * @return list<string>
     */
    public function montarFiltrosVideo(
        AjustesEdicaoVideoDTO $ajustes,
        float $duracaoSaidaSegundos = 0.0,
        ?PerfilCorVideoDTO $perfilCor = null,
        ?\DateTimeImmutable $dataCarimbo = null,
    ): array {
        $filtros = $this->montarFiltrosConversaoCorSdr($perfilCor);

        if ($ajustes->estabilizar) {
            $filtros[] = self::FILTRO_ESTABILIZAR;
        }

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

        if ($ajustes->inverterCores) {
            $filtros[] = self::FILTRO_INVERTER_CORES;
        }

        if ($ajustes->nitidez > 0) {
            $forca = round(($ajustes->nitidez / self::DIVISOR_PORCENTAGEM) * self::NITIDEZ_MAXIMA, 3);
            $filtros[] = sprintf('unsharp=5:5:%.3f:5:5:0.0', $forca);
        }

        if ($ajustes->desfoque > 0) {
            $raio = max(1, (int) round(($ajustes->desfoque / self::DIVISOR_PORCENTAGEM) * self::DESFOQUE_MAXIMO));
            $filtros[] = sprintf('boxblur=%d:1', $raio);
        }

        $filtros = [...$filtros, ...$this->montarFiltrosTransformacao($ajustes)];

        $filtroCrop = $this->montarFiltroProporcao($ajustes);
        if (null !== $filtroCrop) {
            $filtros[] = $filtroCrop;
        }

        if ($ajustes->zoom > 100) {
            $fator = round($ajustes->zoom / self::DIVISOR_PORCENTAGEM, 4);
            $filtros[] = sprintf('crop=w=iw/%.4f:h=ih/%.4f', $fator, $fator);
        }

        $filtros = [...$filtros, ...$this->montarFiltrosAcabamento($ajustes)];

        $filtroResolucao = $this->montarFiltroResolucao($ajustes->resolucaoSaida);
        if (null !== $filtroResolucao) {
            $filtros[] = $filtroResolucao;
        }

        $filtroMoldura = $this->montarFiltroMoldura($ajustes);
        if (null !== $filtroMoldura) {
            $filtros[] = $filtroMoldura;
        }

        $filtroTexto = $this->montarFiltroTexto($ajustes);
        if (null !== $filtroTexto) {
            $filtros[] = $filtroTexto;
        }

        $filtroCarimbo = $this->montarFiltroCarimbo($ajustes, $dataCarimbo);
        if (null !== $filtroCarimbo) {
            $filtros[] = $filtroCarimbo;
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

        if ($ajustes->reduzirRuido) {
            $filtros[] = self::FILTRO_REDUZIR_RUIDO;
        }

        if ($ajustes->realcarVoz) {
            $filtros[] = self::FILTRO_REALCAR_VOZ;
        }

        if (0 !== $ajustes->graves) {
            $filtros[] = sprintf('bass=g=%d', $ajustes->graves);
        }

        if (0 !== $ajustes->agudos) {
            $filtros[] = sprintf('treble=g=%d', $ajustes->agudos);
        }

        if (self::VOLUME_PADRAO !== $ajustes->volume) {
            $filtros[] = sprintf('volume=%.3f', $ajustes->volume / self::DIVISOR_PORCENTAGEM);
        }

        if (abs($ajustes->velocidade - self::VELOCIDADE_PADRAO) > 0.001) {
            $filtros = [...$filtros, ...$this->montarFiltrosAtempo($ajustes->velocidade)];
        }

        if ($ajustes->normalizarVolume) {
            $filtros[] = self::FILTRO_NORMALIZAR_VOLUME;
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
        ?\DateTimeImmutable $dataCarimbo = null,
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

        $filtrosVideo = $this->montarFiltrosVideo($ajustes, $duracaoSaidaSegundos, $perfilCor, $dataCarimbo);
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
        $fator = max(
            self::BRILHO_FATOR_MINIMO,
            min(
                self::BRILHO_FATOR_MAXIMO,
                1.0 + ($ajustes->brilho / self::DIVISOR_BRILHO) + ($ajustes->exposicao / self::DIVISOR_EXPOSICAO),
            ),
        );
        $temperatura = $ajustes->temperatura / self::DIVISOR_PORCENTAGEM;
        $tonalidade = $ajustes->tonalidade / self::DIVISOR_PORCENTAGEM;

        $fatorVermelho = $fator * (1.0 + $temperatura * self::TEMPERATURA_VERMELHO) * (1.0 + $tonalidade * self::TONALIDADE_VERMELHO_AZUL);
        $fatorVerde = $fator * (1.0 + $temperatura * self::TEMPERATURA_VERDE) * (1.0 - $tonalidade * self::TONALIDADE_VERDE);
        $fatorAzul = $fator * (1.0 - $temperatura * self::TEMPERATURA_AZUL) * (1.0 + $tonalidade * self::TONALIDADE_VERMELHO_AZUL);

        $contraste = max(self::CONTRASTE_MINIMO, min(self::CONTRASTE_MAXIMO, 1.0 + ($ajustes->contraste / self::DIVISOR_PORCENTAGEM)));

        $neutro = abs($fatorVermelho - 1.0) < 0.001
            && abs($fatorVerde - 1.0) < 0.001
            && abs($fatorAzul - 1.0) < 0.001
            && abs($contraste - 1.0) < 0.001;
        if ($neutro) {
            return null;
        }

        return sprintf(
            'lutrgb=r=%s:g=%s:b=%s',
            $this->expressaoCanalCss($fatorVermelho, $contraste),
            $this->expressaoCanalCss($fatorVerde, $contraste),
            $this->expressaoCanalCss($fatorAzul, $contraste),
        );
    }

    private function expressaoCanalCss(float $brilho, float $contraste): string
    {
        return sprintf(
            "'clip((clip(val*%.3f,0,255)-%.1f)*%.3f+%.1f,0,255)'",
            $brilho,
            self::MEIO_CANAL_RGB,
            $contraste,
            self::MEIO_CANAL_RGB,
        );
    }

    private function montarFiltroEq(AjustesEdicaoVideoDTO $ajustes): ?string
    {
        $parametros = [];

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

    private function montarFiltroProporcao(AjustesEdicaoVideoDTO $ajustes): ?string
    {
        if (!isset(self::MAPA_PROPORCOES[$ajustes->proporcao])) {
            return null;
        }

        [$largura, $altura] = self::MAPA_PROPORCOES[$ajustes->proporcao];
        $larguraCanvas = sprintf('max(iw\\,ih*%d/%d)', $largura, $altura);
        $alturaCanvas = sprintf('max(ih\\,iw*%d/%d)', $altura, $largura);
        $larguraCorte = sprintf('min(iw\\,ih*%d/%d)', $largura, $altura);
        $alturaCorte = sprintf('min(ih\\,iw*%d/%d)', $altura, $largura);

        if ('barras' === $ajustes->enquadramento) {
            return sprintf(
                'pad=w=trunc(%s/2)*2:h=trunc(%s/2)*2:x=(ow-iw)/2:y=(oh-ih)/2:color=black',
                $larguraCanvas,
                $alturaCanvas,
            );
        }

        if ('desfocado' === $ajustes->enquadramento) {
            return sprintf(
                'split=3[edfundo][edfrente][edmolde];'
                .'[edmolde]pad=w=trunc(%s/2)*2:h=trunc(%s/2)*2:x=(ow-iw)/2:y=(oh-ih)/2[edtela];'
                .'[edfundo]scale=w=iw/%d:h=ih/%d:flags=fast_bilinear,%s[edpequeno];'
                .'[edpequeno][edtela]scale2ref=w=iw:h=ih:force_original_aspect_ratio=increase:flags=fast_bilinear[edborrado][edtelaref];'
                .'[edtelaref][edborrado]overlay=x=(W-w)/2:y=(H-h)/2[edbase];'
                .'[edbase][edfrente]overlay=x=(W-w)/2:y=(H-h)/2',
                $larguraCanvas,
                $alturaCanvas,
                self::REDUCAO_FUNDO_DESFOCADO,
                self::REDUCAO_FUNDO_DESFOCADO,
                self::DESFOQUE_FUNDO,
            );
        }

        return sprintf(
            'crop=w=%s:h=%s:x=(iw-ow)*%.3f:y=(ih-oh)*%.3f',
            $larguraCorte,
            $alturaCorte,
            (1 + $ajustes->posicaoCorteX / self::DIVISOR_PORCENTAGEM) / 2,
            (1 + $ajustes->posicaoCorteY / self::DIVISOR_PORCENTAGEM) / 2,
        );
    }

    /**
     * @return list<string>
     */
    private function montarFiltrosAcabamento(AjustesEdicaoVideoDTO $ajustes): array
    {
        $filtros = [];

        if ($ajustes->desbotar > 0) {
            $piso = (int) round(($ajustes->desbotar / self::DIVISOR_PORCENTAGEM) * self::CLARIDADE_MAXIMA_DESBOTAR);
            $filtros[] = sprintf("lutrgb=r='max(val,%d)':g='max(val,%d)':b='max(val,%d)'", $piso, $piso, $piso);
        }

        if ($ajustes->vinheta > 0) {
            $angulo = round(($ajustes->vinheta / self::DIVISOR_PORCENTAGEM) * self::ANGULO_VINHETA_MAXIMO, 3);
            $filtros[] = sprintf('vignette=angle=%.3f', $angulo);
        }

        if ($ajustes->granulacao > 0) {
            $forca = (int) max(1, round(($ajustes->granulacao / self::DIVISOR_PORCENTAGEM) * self::GRANULACAO_MAXIMA));
            $filtros[] = sprintf('noise=alls=%d:allf=t', $forca);
        }

        if ($ajustes->linhasTv > 0) {
            $opacidade = round(($ajustes->linhasTv / self::DIVISOR_PORCENTAGEM) * self::OPACIDADE_MAXIMA_LINHAS, 2);
            $filtros[] = sprintf(
                'drawgrid=w=iw:h=max(2\,ih/%d):t=max(1\,ih/%d):c=black@%.2f',
                self::LINHAS_TV_POR_ALTURA,
                self::LINHAS_TV_POR_ALTURA * 2,
                $opacidade,
            );
        }

        return $filtros;
    }

    private function montarFiltroCarimbo(AjustesEdicaoVideoDTO $ajustes, ?\DateTimeImmutable $data): ?string
    {
        if ('nenhum' === $ajustes->carimboData || null === $data) {
            return null;
        }

        $caminhoFonte = $this->resolverCaminhoFonte();
        if (null === $caminhoFonte) {
            return null;
        }

        $texto = $data->format('data_hora' === $ajustes->carimboData ? self::FORMATO_CARIMBO_DATA_HORA : self::FORMATO_CARIMBO_DATA);
        [$expressaoX, $expressaoY] = match ($ajustes->posicaoCarimbo) {
            'sup_esq' => ['w*0.04', 'h*0.04'],
            'sup_dir' => ['w-text_w-w*0.04', 'h*0.04'],
            'inf_esq' => ['w*0.04', 'h-text_h-h*0.04'],
            default => ['w-text_w-w*0.04', 'h-text_h-h*0.04'],
        };

        return 'drawtext='.implode(':', [
            sprintf("fontfile='%s'", str_replace(['\\', ':'], ['\\\\', '\\:'], $caminhoFonte)),
            sprintf("text='%s'", $this->escaparTextoDrawtext($texto)),
            'expansion=none',
            'fontsize=h*0.042',
            sprintf('fontcolor=%s', self::COR_CARIMBO),
            sprintf('x=%s', $expressaoX),
            sprintf('y=%s', $expressaoY),
            'shadowcolor=black@0.7',
            'shadowx=2',
            'shadowy=2',
        ]);
    }

    private function escaparTextoDrawtext(string $texto): string
    {
        return str_replace(
            ['\\', ':', "'", ',', ';'],
            ['\\\\', '\\:', self::APOSTROFO_TIPOGRAFICO, '\\,', '\\;'],
            $texto,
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

        $textoEscapado = $this->escaparTextoDrawtext($texto);
        $fonteEscapada = str_replace(['\\', ':'], ['\\\\', '\\:'], $caminhoFonte);
        $corHex = ltrim($ajustes->corTexto, '#');

        $expressaoY = match ($ajustes->posicaoTexto) {
            'topo' => 'h*0.08',
            'centro' => '(h-text_h)/2',
            default => 'h-text_h-(h*0.08)',
        };

        $expressaoX = match ($ajustes->alinhamentoTexto) {
            'esquerda' => self::MARGEM_LATERAL_TEXTO,
            'direita' => 'w-text_w-'.self::MARGEM_LATERAL_TEXTO,
            default => '(w-text_w)/2',
        };
        $opacidade = $ajustes->opacidadeTexto / self::DIVISOR_PORCENTAGEM;

        $parametros = [
            sprintf("fontfile='%s'", $fonteEscapada),
            sprintf("text='%s'", $textoEscapado),
            'expansion=none',
            sprintf('fontsize=%d', max(18, min(72, $ajustes->tamanhoTexto))),
            sprintf('fontcolor=0x%s@%.2f', $corHex, $opacidade),
            sprintf('x=%s', $expressaoX),
            sprintf('y=%s', $expressaoY),
            sprintf('shadowcolor=black@%.2f', self::OPACIDADE_SOMBRA_TEXTO * $opacidade),
            'shadowx=2',
            'shadowy=2',
        ];

        if ($ajustes->contornoTexto) {
            $parametros[] = 'borderw=3';
            $parametros[] = 'bordercolor=black@0.85';
        }

        if ($ajustes->fundoTexto) {
            $parametros[] = 'box=1';
            $parametros[] = sprintf('boxcolor=black@%.2f', self::OPACIDADE_FUNDO_TEXTO * $opacidade);
            $parametros[] = 'boxborderw=14';
        }

        return 'drawtext='.implode(':', $parametros);
    }

    private function montarFiltroMoldura(AjustesEdicaoVideoDTO $ajustes): ?string
    {
        if ($ajustes->molduraEspessura <= 0) {
            return null;
        }

        return sprintf(
            'drawbox=x=0:y=0:w=iw:h=ih:t=max(1\\,trunc(iw*%.4f)):color=0x%s@1',
            $ajustes->molduraEspessura / self::DIVISOR_MOLDURA,
            ltrim($ajustes->molduraCor, '#'),
        );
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
