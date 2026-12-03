<?php

declare(strict_types=1);

namespace App\Interface;

use App\DataObject\EditorVideo\AjustesEdicaoVideoDTO;
use App\DataObject\EditorVideo\MetadataVideoInspecionadoDTO;
use App\DataObject\EditorVideo\TrechoEdicaoVideoDTO;

interface RenderizadorVideoInterface
{
    public function inspecionar(string $caminho): MetadataVideoInspecionadoDTO;

    /**
     * @param list<TrechoEdicaoVideoDTO> $trechos
     * @param callable(int): void        $aoProgredir
     */
    public function renderizarUnido(
        string $caminhoOrigem,
        string $caminhoDestino,
        array $trechos,
        AjustesEdicaoVideoDTO $ajustes,
        bool $temAudioOrigem,
        ?\DateTimeImmutable $dataCaptura,
        callable $aoProgredir,
    ): void;

    /**
     * @param callable(int): void $aoProgredir
     */
    public function renderizarTrecho(
        string $caminhoOrigem,
        string $caminhoDestino,
        TrechoEdicaoVideoDTO $trecho,
        AjustesEdicaoVideoDTO $ajustes,
        bool $temAudioOrigem,
        ?\DateTimeImmutable $dataCaptura,
        callable $aoProgredir,
    ): void;

    public function gerarMiniatura(string $caminhoVideo, string $caminhoDestinoJpg): bool;

    /**
     * @param callable(int): void $aoProgredir
     */
    public function gerarPreviaCor(string $caminhoOrigem, string $caminhoDestino, float $duracaoSegundos, callable $aoProgredir): void;
}
