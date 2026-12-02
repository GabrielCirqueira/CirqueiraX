<?php

declare(strict_types=1);

namespace App\DataObject\Musica\Retrospectiva;

use App\Enum\PerfilOuvinteMusica;

final readonly class PerfilOuvinteDTO
{
    /**
     * @param array<string, int> $tracos
     */
    public function __construct(
        public PerfilOuvinteMusica $perfil,
        public array $tracos,
    ) {
    }

    /**
     * @return array{codigo: string, tracos: list<array{codigo: string, valor: int}>}
     */
    public function paraArray(): array
    {
        $tracos = [];
        foreach ($this->tracos as $codigo => $valor) {
            $tracos[] = ['codigo' => $codigo, 'valor' => $valor];
        }

        return ['codigo' => $this->perfil->value, 'tracos' => $tracos];
    }
}
