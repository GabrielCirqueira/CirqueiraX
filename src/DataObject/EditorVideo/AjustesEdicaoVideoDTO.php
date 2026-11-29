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
        public bool $pretoEBranco = false,
        public bool $sepia = false,
        #[Assert\Choice(choices: RegrasEditorVideo::ROTACOES_PERMITIDAS)]
        public int $rotacao = 0,
        public bool $espelharHorizontal = false,
        public bool $espelharVertical = false,
        #[Assert\Range(min: 0, max: 200)]
        public int $volume = 100,
        public bool $mudo = false,
        #[Assert\Choice(choices: RegrasEditorVideo::VELOCIDADES_PERMITIDAS)]
        public float $velocidade = 1.0,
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
            'pretoEBranco' => $this->pretoEBranco,
            'sepia' => $this->sepia,
            'rotacao' => $this->rotacao,
            'espelharHorizontal' => $this->espelharHorizontal,
            'espelharVertical' => $this->espelharVertical,
            'volume' => $this->volume,
            'mudo' => $this->mudo,
            'velocidade' => $this->velocidade,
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
            pretoEBranco: (bool) ($dados['pretoEBranco'] ?? false),
            sepia: (bool) ($dados['sepia'] ?? false),
            rotacao: (int) ($dados['rotacao'] ?? 0),
            espelharHorizontal: (bool) ($dados['espelharHorizontal'] ?? false),
            espelharVertical: (bool) ($dados['espelharVertical'] ?? false),
            volume: (int) ($dados['volume'] ?? 100),
            mudo: (bool) ($dados['mudo'] ?? false),
            velocidade: (float) ($dados['velocidade'] ?? 1.0),
        );
    }
}
