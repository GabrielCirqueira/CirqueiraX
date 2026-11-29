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
        public int $vinheta = 0,
        public bool $pretoEBranco = false,
        public bool $sepia = false,
        #[Assert\Choice(choices: RegrasEditorVideo::PROPORCOES_PERMITIDAS)]
        public string $proporcao = 'original',
        #[Assert\Choice(choices: RegrasEditorVideo::ROTACOES_PERMITIDAS)]
        public int $rotacao = 0,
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
            'vinheta' => $this->vinheta,
            'pretoEBranco' => $this->pretoEBranco,
            'sepia' => $this->sepia,
            'proporcao' => $this->proporcao,
            'rotacao' => $this->rotacao,
            'espelharHorizontal' => $this->espelharHorizontal,
            'espelharVertical' => $this->espelharVertical,
            'volume' => $this->volume,
            'mudo' => $this->mudo,
            'velocidade' => $this->velocidade,
            'fadeInSegundos' => $this->fadeInSegundos,
            'fadeOutSegundos' => $this->fadeOutSegundos,
        ];
    }

    /**
     * @param array<string, mixed> $dados
     */
    public static function deArray(array $dados): self
    {
        return new self(
            brilho: (int) ($dados['brilho'] ?? 0),
            contraste: (int) ($dados['contraste'] ?? 0),
            saturacao: (int) ($dados['saturacao'] ?? 0),
            exposicao: (int) ($dados['exposicao'] ?? 0),
            matiz: (int) ($dados['matiz'] ?? 0),
            nitidez: (int) ($dados['nitidez'] ?? 0),
            vinheta: (int) ($dados['vinheta'] ?? 0),
            pretoEBranco: (bool) ($dados['pretoEBranco'] ?? false),
            sepia: (bool) ($dados['sepia'] ?? false),
            proporcao: is_string($dados['proporcao'] ?? null) ? $dados['proporcao'] : 'original',
            rotacao: (int) ($dados['rotacao'] ?? 0),
            espelharHorizontal: (bool) ($dados['espelharHorizontal'] ?? false),
            espelharVertical: (bool) ($dados['espelharVertical'] ?? false),
            volume: (int) ($dados['volume'] ?? 100),
            mudo: (bool) ($dados['mudo'] ?? false),
            velocidade: (float) ($dados['velocidade'] ?? 1.0),
            fadeInSegundos: (float) ($dados['fadeInSegundos'] ?? 0.0),
            fadeOutSegundos: (float) ($dados['fadeOutSegundos'] ?? 0.0),
        );
    }
}
