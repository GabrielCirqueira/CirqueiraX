<?php

declare(strict_types=1);

namespace App\Interface;

use Symfony\Component\HttpFoundation\File\UploadedFile;

interface ArmazenamentoProjetoMidiasInterface
{
    public function espacoLivreBytes(): int;

    /**
     * @param resource $conteudo
     */
    public function receberParte(int $usuarioId, string $projetoUuid, string $itemUuid, int $indice, int $tamanhoParte, int $tamanhoTotal, $conteudo): void;

    public function totalPartesRecebidas(int $usuarioId, string $projetoUuid, string $itemUuid): int;

    public function tamanhoDoOriginal(int $usuarioId, string $projetoUuid, string $itemUuid): int;

    public function salvarEditado(int $usuarioId, string $projetoUuid, string $itemUuid, UploadedFile $arquivo): void;

    public function removerEditado(int $usuarioId, string $projetoUuid, string $itemUuid): void;

    public function salvarMiniatura(int $usuarioId, string $projetoUuid, string $itemUuid, UploadedFile $arquivo): void;

    public function caminhoOriginal(int $usuarioId, string $projetoUuid, string $itemUuid): string;

    public function caminhoEditado(int $usuarioId, string $projetoUuid, string $itemUuid): string;

    public function caminhoMiniatura(int $usuarioId, string $projetoUuid, string $itemUuid): string;

    public function removerItem(int $usuarioId, string $projetoUuid, string $itemUuid): void;

    public function removerProjeto(int $usuarioId, string $projetoUuid): void;
}
