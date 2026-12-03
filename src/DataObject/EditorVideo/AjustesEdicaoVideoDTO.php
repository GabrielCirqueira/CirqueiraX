<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

use App\Domain\EditorVideo\RegrasEditorVideo;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class AjustesEdicaoVideoDTO
{
    private const string COR_PADRAO = '#FFFFFF';
    private const string PADRAO_COR_HEX = '/^#[0-9A-Fa-f]{6}$/';

    public function __construct(
        #[Assert\Range(min: -100, max: 100)]
        public int $brilho = 0,
        #[Assert\Range(min: -100, max: 100)]
        public int $contraste = 0,
        #[Assert\Range(min: -100, max: 100)]
        public int $saturacao = 0,
        #[Assert\Range(min: -100, max: 100)]
        public int $exposicao = 0,
        #[Assert\Range(min: -180, max: 180)]
        public int $matiz = 0,
        #[Assert\Range(min: 0, max: 100)]
        public int $nitidez = 0,
        #[Assert\Range(min: 0, max: 100)]
        public int $desfoque = 0,
        #[Assert\Range(min: 0, max: 100)]
        public int $vinheta = 0,
        public bool $pretoEBranco = false,
        public bool $sepia = false,
        #[Assert\Choice(choices: RegrasEditorVideo::PROPORCOES_PERMITIDAS)]
        public string $proporcao = 'original',
        #[Assert\Choice(choices: RegrasEditorVideo::ROTACOES_PERMITIDAS)]
        public int $rotacao = 0,
        #[Assert\Range(min: 100, max: 200)]
        public int $zoom = 100,
        public bool $espelharHorizontal = false,
        public bool $espelharVertical = false,
        #[Assert\Range(min: 0, max: 200)]
        public int $volume = 100,
        public bool $mudo = false,
        #[Assert\Choice(choices: RegrasEditorVideo::VELOCIDADES_PERMITIDAS)]
        public float $velocidade = 1.0,
        #[Assert\Range(min: 0.0, max: 3.0)]
        public float $fadeInSegundos = 0.0,
        #[Assert\Range(min: 0.0, max: 3.0)]
        public float $fadeOutSegundos = 0.0,
        #[Assert\Length(max: 120)]
        public string $textoSobreposicao = '',
        #[Assert\Choice(choices: RegrasEditorVideo::POSICOES_TEXTO_PERMITIDAS)]
        public string $posicaoTexto = 'rodape',
        #[Assert\Range(min: 18, max: 72)]
        public int $tamanhoTexto = 36,
        #[Assert\Regex(pattern: '/^#[0-9A-Fa-f]{6}$/')]
        public string $corTexto = '#FFFFFF',
        public bool $fundoTexto = true,
        #[Assert\Choice(choices: RegrasEditorVideo::RESOLUCOES_SAIDA_PERMITIDAS)]
        public string $resolucaoSaida = 'original',
        #[Assert\Choice(choices: RegrasEditorVideo::QUALIDADES_SAIDA_PERMITIDAS)]
        public string $qualidadeSaida = 'equilibrada',
        #[Assert\Range(min: -100, max: 100)]
        public int $temperatura = 0,
        #[Assert\Range(min: -100, max: 100)]
        public int $tonalidade = 0,
        #[Assert\Range(min: 0, max: 100)]
        public int $desbotar = 0,
        #[Assert\Range(min: 0, max: 100)]
        public int $granulacao = 0,
        #[Assert\Range(min: 0, max: 100)]
        public int $linhasTv = 0,
        public bool $estabilizar = false,
        #[Assert\Choice(choices: RegrasEditorVideo::ENQUADRAMENTOS_PERMITIDOS)]
        public string $enquadramento = 'preencher',
        #[Assert\Range(min: -100, max: 100)]
        public int $posicaoCorteX = 0,
        #[Assert\Range(min: -100, max: 100)]
        public int $posicaoCorteY = 0,
        public bool $normalizarVolume = false,
        public bool $reduzirRuido = false,
        public bool $realcarVoz = false,
        public bool $contornoTexto = false,
        #[Assert\Choice(choices: RegrasEditorVideo::CARIMBOS_DATA_PERMITIDOS)]
        public string $carimboData = 'nenhum',
        #[Assert\Choice(choices: RegrasEditorVideo::POSICOES_CARIMBO_PERMITIDAS)]
        public string $posicaoCarimbo = 'inf_dir',
        public bool $inverterCores = false,
        #[Assert\Range(min: 0, max: RegrasEditorVideo::MOLDURA_ESPESSURA_MAXIMA)]
        public int $molduraEspessura = 0,
        #[Assert\Regex(pattern: '/^#[0-9A-Fa-f]{6}$/')]
        public string $molduraCor = '#FFFFFF',
        #[Assert\Range(min: RegrasEditorVideo::OPACIDADE_TEXTO_MINIMA, max: RegrasEditorVideo::OPACIDADE_TEXTO_MAXIMA)]
        public int $opacidadeTexto = 100,
        #[Assert\Choice(choices: RegrasEditorVideo::ALINHAMENTOS_TEXTO_PERMITIDOS)]
        public string $alinhamentoTexto = 'centro',
        #[Assert\Range(min: -RegrasEditorVideo::GANHO_EQUALIZADOR_MAXIMO_DB, max: RegrasEditorVideo::GANHO_EQUALIZADOR_MAXIMO_DB)]
        public int $graves = 0,
        #[Assert\Range(min: -RegrasEditorVideo::GANHO_EQUALIZADOR_MAXIMO_DB, max: RegrasEditorVideo::GANHO_EQUALIZADOR_MAXIMO_DB)]
        public int $agudos = 0,
    ) {
    }

    /**
     * @return array<string, mixed>
     */
    public function paraArray(): array
    {
        return [
            'brilho' => $this->brilho,
            'contraste' => $this->contraste,
            'saturacao' => $this->saturacao,
            'exposicao' => $this->exposicao,
            'matiz' => $this->matiz,
            'nitidez' => $this->nitidez,
            'desfoque' => $this->desfoque,
            'vinheta' => $this->vinheta,
            'pretoEBranco' => $this->pretoEBranco,
            'sepia' => $this->sepia,
            'proporcao' => $this->proporcao,
            'rotacao' => $this->rotacao,
            'zoom' => $this->zoom,
            'espelharHorizontal' => $this->espelharHorizontal,
            'espelharVertical' => $this->espelharVertical,
            'volume' => $this->volume,
            'mudo' => $this->mudo,
            'velocidade' => $this->velocidade,
            'fadeInSegundos' => $this->fadeInSegundos,
            'fadeOutSegundos' => $this->fadeOutSegundos,
            'textoSobreposicao' => $this->textoSobreposicao,
            'posicaoTexto' => $this->posicaoTexto,
            'tamanhoTexto' => $this->tamanhoTexto,
            'corTexto' => $this->corTexto,
            'fundoTexto' => $this->fundoTexto,
            'resolucaoSaida' => $this->resolucaoSaida,
            'qualidadeSaida' => $this->qualidadeSaida,
            'temperatura' => $this->temperatura,
            'tonalidade' => $this->tonalidade,
            'desbotar' => $this->desbotar,
            'granulacao' => $this->granulacao,
            'linhasTv' => $this->linhasTv,
            'estabilizar' => $this->estabilizar,
            'enquadramento' => $this->enquadramento,
            'posicaoCorteX' => $this->posicaoCorteX,
            'posicaoCorteY' => $this->posicaoCorteY,
            'normalizarVolume' => $this->normalizarVolume,
            'reduzirRuido' => $this->reduzirRuido,
            'realcarVoz' => $this->realcarVoz,
            'contornoTexto' => $this->contornoTexto,
            'carimboData' => $this->carimboData,
            'posicaoCarimbo' => $this->posicaoCarimbo,
            'inverterCores' => $this->inverterCores,
            'molduraEspessura' => $this->molduraEspessura,
            'molduraCor' => $this->molduraCor,
            'opacidadeTexto' => $this->opacidadeTexto,
            'alinhamentoTexto' => $this->alinhamentoTexto,
            'graves' => $this->graves,
            'agudos' => $this->agudos,
        ];
    }

    /**
     * @param array<string, mixed> $dados
     */
    public static function deArray(array $dados): self
    {
        $corSegura = self::corHex($dados['corTexto'] ?? null);
        $posicaoBruta = is_string($dados['posicaoTexto'] ?? null) ? $dados['posicaoTexto'] : 'rodape';
        $posicaoSegura = in_array($posicaoBruta, RegrasEditorVideo::POSICOES_TEXTO_PERMITIDAS, true) ? $posicaoBruta : 'rodape';
        $resolucaoBruta = is_string($dados['resolucaoSaida'] ?? null) ? $dados['resolucaoSaida'] : 'original';
        $resolucaoSegura = in_array($resolucaoBruta, RegrasEditorVideo::RESOLUCOES_SAIDA_PERMITIDAS, true) ? $resolucaoBruta : 'original';
        $qualidadeBruta = is_string($dados['qualidadeSaida'] ?? null) ? $dados['qualidadeSaida'] : 'equilibrada';
        $qualidadeSegura = in_array($qualidadeBruta, RegrasEditorVideo::QUALIDADES_SAIDA_PERMITIDAS, true) ? $qualidadeBruta : 'equilibrada';

        return new self(
            brilho: (int) ($dados['brilho'] ?? 0),
            contraste: (int) ($dados['contraste'] ?? 0),
            saturacao: (int) ($dados['saturacao'] ?? 0),
            exposicao: (int) ($dados['exposicao'] ?? 0),
            matiz: (int) ($dados['matiz'] ?? 0),
            nitidez: (int) ($dados['nitidez'] ?? 0),
            desfoque: max(0, min(100, (int) ($dados['desfoque'] ?? 0))),
            vinheta: (int) ($dados['vinheta'] ?? 0),
            pretoEBranco: (bool) ($dados['pretoEBranco'] ?? false),
            sepia: (bool) ($dados['sepia'] ?? false),
            proporcao: is_string($dados['proporcao'] ?? null) ? $dados['proporcao'] : 'original',
            rotacao: (int) ($dados['rotacao'] ?? 0),
            zoom: max(100, min(200, (int) ($dados['zoom'] ?? 100))),
            espelharHorizontal: (bool) ($dados['espelharHorizontal'] ?? false),
            espelharVertical: (bool) ($dados['espelharVertical'] ?? false),
            volume: (int) ($dados['volume'] ?? 100),
            mudo: (bool) ($dados['mudo'] ?? false),
            velocidade: (float) ($dados['velocidade'] ?? 1.0),
            fadeInSegundos: (float) ($dados['fadeInSegundos'] ?? 0.0),
            fadeOutSegundos: (float) ($dados['fadeOutSegundos'] ?? 0.0),
            textoSobreposicao: is_string($dados['textoSobreposicao'] ?? null) ? mb_substr($dados['textoSobreposicao'], 0, 120) : '',
            posicaoTexto: $posicaoSegura,
            tamanhoTexto: max(18, min(72, (int) ($dados['tamanhoTexto'] ?? 36))),
            corTexto: $corSegura,
            fundoTexto: (bool) ($dados['fundoTexto'] ?? true),
            resolucaoSaida: $resolucaoSegura,
            qualidadeSaida: $qualidadeSegura,
            temperatura: self::limitar($dados['temperatura'] ?? 0, -100, 100),
            tonalidade: self::limitar($dados['tonalidade'] ?? 0, -100, 100),
            desbotar: self::limitar($dados['desbotar'] ?? 0, 0, 100),
            granulacao: self::limitar($dados['granulacao'] ?? 0, 0, 100),
            linhasTv: self::limitar($dados['linhasTv'] ?? 0, 0, 100),
            estabilizar: (bool) ($dados['estabilizar'] ?? false),
            enquadramento: self::escolher($dados['enquadramento'] ?? null, RegrasEditorVideo::ENQUADRAMENTOS_PERMITIDOS, 'preencher'),
            posicaoCorteX: self::limitar($dados['posicaoCorteX'] ?? 0, -100, 100),
            posicaoCorteY: self::limitar($dados['posicaoCorteY'] ?? 0, -100, 100),
            normalizarVolume: (bool) ($dados['normalizarVolume'] ?? false),
            reduzirRuido: (bool) ($dados['reduzirRuido'] ?? false),
            realcarVoz: (bool) ($dados['realcarVoz'] ?? false),
            contornoTexto: (bool) ($dados['contornoTexto'] ?? false),
            carimboData: self::escolher($dados['carimboData'] ?? null, RegrasEditorVideo::CARIMBOS_DATA_PERMITIDOS, 'nenhum'),
            posicaoCarimbo: self::escolher($dados['posicaoCarimbo'] ?? null, RegrasEditorVideo::POSICOES_CARIMBO_PERMITIDAS, 'inf_dir'),
            inverterCores: (bool) ($dados['inverterCores'] ?? false),
            molduraEspessura: self::limitar($dados['molduraEspessura'] ?? 0, 0, RegrasEditorVideo::MOLDURA_ESPESSURA_MAXIMA),
            molduraCor: self::corHex($dados['molduraCor'] ?? null),
            opacidadeTexto: self::limitar($dados['opacidadeTexto'] ?? RegrasEditorVideo::OPACIDADE_TEXTO_MAXIMA, RegrasEditorVideo::OPACIDADE_TEXTO_MINIMA, RegrasEditorVideo::OPACIDADE_TEXTO_MAXIMA),
            alinhamentoTexto: self::escolher($dados['alinhamentoTexto'] ?? null, RegrasEditorVideo::ALINHAMENTOS_TEXTO_PERMITIDOS, 'centro'),
            graves: self::limitar($dados['graves'] ?? 0, -RegrasEditorVideo::GANHO_EQUALIZADOR_MAXIMO_DB, RegrasEditorVideo::GANHO_EQUALIZADOR_MAXIMO_DB),
            agudos: self::limitar($dados['agudos'] ?? 0, -RegrasEditorVideo::GANHO_EQUALIZADOR_MAXIMO_DB, RegrasEditorVideo::GANHO_EQUALIZADOR_MAXIMO_DB),
        );
    }

    private static function corHex(mixed $valor): string
    {
        $bruta = is_string($valor) ? trim($valor) : self::COR_PADRAO;

        return 1 === preg_match(self::PADRAO_COR_HEX, $bruta) ? strtoupper($bruta) : self::COR_PADRAO;
    }

    private static function limitar(mixed $valor, int $minimo, int $maximo): int
    {
        return max($minimo, min($maximo, is_numeric($valor) ? (int) round((float) $valor) : 0));
    }

    /**
     * @param list<string> $permitidos
     */
    private static function escolher(mixed $valor, array $permitidos, string $padrao): string
    {
        return is_string($valor) && in_array($valor, $permitidos, true) ? $valor : $padrao;
    }
}
