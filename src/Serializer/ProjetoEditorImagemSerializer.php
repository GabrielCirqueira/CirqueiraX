<?php

declare(strict_types=1);

namespace App\Serializer;

use App\Entity\ProjetoEditorImagem;
use DateTimeInterface;

final readonly class ProjetoEditorImagemSerializer
{
    /**
     * @return array<string, mixed>
     */
    public function normalizarResumo(ProjetoEditorImagem $projeto): array
    {
        return [
            'uuid' => $projeto->uuidTexto(),
            'titulo' => $projeto->titulo(),
            'largura' => $projeto->largura(),
            'altura' => $projeto->altura(),
            'totalCamadas' => $projeto->totalCamadas(),
            'temMiniatura' => $projeto->isComMiniatura(),
            'temImagemBase' => $projeto->isComImagemBase(),
            'mediaItemOrigemUuid' => $projeto->mediaItemOrigemUuid(),
            'criadoEm' => $projeto->criadoEm()->format(DateTimeInterface::ATOM),
            'atualizadoEm' => $projeto->atualizadoEm()->format(DateTimeInterface::ATOM),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function normalizarDetalhe(ProjetoEditorImagem $projeto): array
    {
        return [
            ...$this->normalizarResumo($projeto),
            'estadoCena' => $projeto->estadoCena(),
            'camadasImagemIds' => array_keys($projeto->arquivosCamadas()),
        ];
    }

    /**
     * @param list<ProjetoEditorImagem> $projetos
     *
     * @return list<array<string, mixed>>
     */
    public function normalizarLista(array $projetos): array
    {
        return array_map(
            fn (ProjetoEditorImagem $projeto): array => $this->normalizarResumo($projeto),
            $projetos,
        );
    }
}
