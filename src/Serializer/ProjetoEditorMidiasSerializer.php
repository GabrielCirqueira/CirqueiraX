<?php

declare(strict_types=1);

namespace App\Serializer;

use App\DataObject\EditorMidias\ProjetoMidiasComItensDTO;
use App\Entity\ItemProjetoEditorMidias;
use DateTimeInterface;

final readonly class ProjetoEditorMidiasSerializer
{
    private const int TOTAL_CAPAS = 4;

    /**
     * @return array<string, mixed>
     */
    public function normalizarResumo(ProjetoMidiasComItensDTO $dto): array
    {
        $projeto = $dto->projeto;
        $capas = [];
        $totalImagens = 0;
        $totalVideos = 0;
        foreach ($dto->itens as $item) {
            $item->isVideo() ? ++$totalVideos : ++$totalImagens;
            if ($item->isPossuiMiniatura() && count($capas) < self::TOTAL_CAPAS) {
                $capas[] = $item->uuidTexto();
            }
        }

        return [
            'uuid' => $projeto->uuidTexto(),
            'titulo' => $projeto->titulo(),
            'totalImagens' => $totalImagens,
            'totalVideos' => $totalVideos,
            'capas' => $capas,
            'criadoEm' => $projeto->criadoEm()->format(DateTimeInterface::ATOM),
            'atualizadoEm' => $projeto->atualizadoEm()->format(DateTimeInterface::ATOM),
        ];
    }

    /**
     * @param list<ProjetoMidiasComItensDTO> $lista
     *
     * @return list<array<string, mixed>>
     */
    public function normalizarLista(array $lista): array
    {
        return array_map($this->normalizarResumo(...), $lista);
    }

    /**
     * @return array<string, mixed>
     */
    public function normalizarDetalhe(ProjetoMidiasComItensDTO $dto): array
    {
        return [
            ...$this->normalizarResumo($dto),
            'itens' => array_map($this->normalizarItem(...), $dto->itens),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function normalizarItem(ItemProjetoEditorMidias $item): array
    {
        return [
            'uuid' => $item->uuidTexto(),
            'tipo' => $item->tipo()->value,
            'nome' => $item->nome(),
            'tipoMime' => $item->tipoMime(),
            'tamanhoBytes' => $item->tamanhoBytes(),
            'situacao' => $item->situacao()->value,
            'possuiEditado' => $item->isPossuiEditado(),
            'possuiMiniatura' => $item->isPossuiMiniatura(),
            'duracaoSegundos' => $item->duracaoSegundos(),
            'modificadoEmMs' => $item->modificadoEmMs(),
            'estado' => (object) $item->estado(),
        ];
    }
}
