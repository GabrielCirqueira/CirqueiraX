<?php

declare(strict_types=1);

namespace App\Serializer;

use App\Entity\ProjetoEditorVideo;
use DateTimeInterface;

final readonly class ProjetoEditorVideoSerializer
{
    /**
     * @param list<ProjetoEditorVideo> $projetos
     *
     * @return list<array<string, mixed>>
     */
    public function normalizarLista(array $projetos): array
    {
        return array_map(fn (ProjetoEditorVideo $projeto): array => $this->normalizarResumo($projeto), $projetos);
    }

    /**
     * @return array<string, mixed>
     */
    public function normalizarResumo(ProjetoEditorVideo $projeto): array
    {
        $uuid = $projeto->uuidTexto();

        return [
            'uuid' => $uuid,
            'titulo' => $projeto->titulo(),
            'modo' => $projeto->modo()->value,
            'destino' => $projeto->destino()->value,
            'mediaItemOrigemUuid' => $projeto->mediaItemOrigemUuid(),
            'temMiniatura' => $projeto->isPossuiMiniatura(),
            'duracaoOriginalSegundos' => $projeto->duracaoOriginalSegundos(),
            'duracaoFinalSegundos' => $projeto->duracaoFinalSegundos(),
            'largura' => $projeto->largura(),
            'altura' => $projeto->altura(),
            'temAudio' => $projeto->isTemAudio(),
            'tamanhoOrigemBytes' => $projeto->tamanhoOrigemBytes(),
            'totalTrechos' => $projeto->totalTrechos(),
            'arquivosSaida' => array_map(
                static fn (array $saida): array => [
                    'indice' => (int) ($saida['indice'] ?? 0),
                    'nomeArquivo' => (string) ($saida['nomeArquivo'] ?? 'video.mp4'),
                    'tamanhoBytes' => (int) ($saida['tamanhoBytes'] ?? 0),
                    'duracaoSegundos' => (float) ($saida['duracaoSegundos'] ?? 0.0),
                    'mediaItemUuid' => is_string($saida['mediaItemUuid'] ?? null) ? $saida['mediaItemUuid'] : null,
                ],
                $projeto->arquivosSaida(),
            ),
            'criadoEm' => $projeto->criadoEm()->format(DateTimeInterface::ATOM),
            'atualizadoEm' => $projeto->atualizadoEm()->format(DateTimeInterface::ATOM),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function normalizarDetalhe(ProjetoEditorVideo $projeto): array
    {
        return [
            ...$this->normalizarResumo($projeto),
            'configuracao' => $projeto->configuracao(),
        ];
    }
}
