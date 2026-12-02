<?php

declare(strict_types=1);

namespace App\DataObject\AzureDevops;

final readonly class ArvoreItensAzureDevopsDTO
{
    /**
     * @param list<ItemTrabalhoAzureDevopsDTO> $itens
     */
    public function __construct(
        public int $raiz,
        public string $organizacao,
        public array $itens,
        public int $totalEncontrado,
        public bool $truncado,
        public \DateTimeImmutable $buscadoEm,
    ) {
    }

    /**
     * @return array<string, mixed>
     */
    public function paraArray(): array
    {
        return [
            'raiz' => $this->raiz,
            'organizacao' => $this->organizacao,
            'itens' => array_map(static fn (ItemTrabalhoAzureDevopsDTO $item): array => $item->paraArray(), $this->itens),
            'totalEncontrado' => $this->totalEncontrado,
            'truncado' => $this->truncado,
            'buscadoEm' => $this->buscadoEm->format(\DateTimeInterface::ATOM),
        ];
    }
}
