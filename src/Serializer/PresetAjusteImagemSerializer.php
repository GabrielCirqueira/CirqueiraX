<?php

declare(strict_types=1);

namespace App\Serializer;

use App\Entity\PresetAjusteImagem;
use DateTimeInterface;

final readonly class PresetAjusteImagemSerializer
{
    /**
     * @return array<string, mixed>
     */
    public function normalizar(PresetAjusteImagem $preset): array
    {
        return [
            'uuid' => $preset->uuidTexto(),
            'nome' => $preset->nome(),
            'ajustes' => $preset->ajustes(),
            'criadoEm' => $preset->criadoEm()->format(DateTimeInterface::ATOM),
            'atualizadoEm' => $preset->atualizadoEm()->format(DateTimeInterface::ATOM),
        ];
    }

    /**
     * @param list<PresetAjusteImagem> $presets
     *
     * @return list<array<string, mixed>>
     */
    public function normalizarLista(array $presets): array
    {
        return array_map($this->normalizar(...), $presets);
    }
}
