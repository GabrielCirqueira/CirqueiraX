<?php

declare(strict_types=1);

namespace App\DataObject\EditorVideo;

use App\Domain\EditorVideo\RegrasEditorVideo;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class AjustesEdicaoVideoDTO
{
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
        ];
    }

    /**
     * @param array<string, mixed> $dados
     */
    public static function deArray(array $dados): self
    {
        $corBruta = is_string($dados['corTexto'] ?? null) ? trim($dados['corTexto']) : '#FFFFFF';
        $corSegura = 1 === preg_match('/^#[0-9A-Fa-f]{6}$/', $corBruta) ? $corBruta : '#FFFFFF';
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
        );
    }
}
