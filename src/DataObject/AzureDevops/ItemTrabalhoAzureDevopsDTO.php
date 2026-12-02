<?php

declare(strict_types=1);

namespace App\DataObject\AzureDevops;

final readonly class ItemTrabalhoAzureDevopsDTO
{
    /**
     * @param list<string> $tags
     */
    public function __construct(
        public int $id,
        public string $tipo,
        public string $titulo,
        public string $estado,
        public ?string $responsavelNome,
        public ?string $responsavelEmail,
        public ?string $projeto,
        public string $link,
        public ?string $descricao,
        public ?string $criteriosAceite,
        public ?string $sprint,
        public ?string $sprintCaminho,
        public ?string $area,
        public array $tags,
        public ?int $prioridade,
        public ?float $esforco,
        public ?float $trabalhoRestante,
        public ?string $criadoEm,
        public ?string $alteradoEm,
        public ?string $fechadoEm,
        public ?int $pai = null,
        public int $nivel = 0,
        public int $totalFilhos = 0,
    ) {
    }

    public function naArvore(?int $pai, int $nivel, int $totalFilhos): self
    {
        return new self(
            $this->id, $this->tipo, $this->titulo, $this->estado, $this->responsavelNome, $this->responsavelEmail,
            $this->projeto, $this->link, $this->descricao, $this->criteriosAceite, $this->sprint, $this->sprintCaminho,
            $this->area, $this->tags, $this->prioridade, $this->esforco, $this->trabalhoRestante, $this->criadoEm,
            $this->alteradoEm, $this->fechadoEm, $pai, $nivel, $totalFilhos,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function paraArray(): array
    {
        return [
            'id' => $this->id,
            'pai' => $this->pai,
            'nivel' => $this->nivel,
            'totalFilhos' => $this->totalFilhos,
            'tipo' => $this->tipo,
            'titulo' => $this->titulo,
            'estado' => $this->estado,
            'responsavel' => null === $this->responsavelNome ? null : ['nome' => $this->responsavelNome, 'email' => $this->responsavelEmail],
            'projeto' => $this->projeto,
            'link' => $this->link,
            'descricao' => $this->descricao,
            'criteriosAceite' => $this->criteriosAceite,
            'sprint' => $this->sprint,
            'sprintCaminho' => $this->sprintCaminho,
            'area' => $this->area,
            'tags' => $this->tags,
            'prioridade' => $this->prioridade,
            'esforco' => $this->esforco,
            'trabalhoRestante' => $this->trabalhoRestante,
            'criadoEm' => $this->criadoEm,
            'alteradoEm' => $this->alteradoEm,
            'fechadoEm' => $this->fechadoEm,
        ];
    }
}
