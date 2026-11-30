<?php

declare(strict_types=1);

namespace App\Interface;

use Symfony\Component\HttpFoundation\File\UploadedFile;

interface ArmazenamentoProjetoImagemInterface
{
    public function salvarMiniatura(int $usuarioId, string $projetoUuid, UploadedFile $arquivo): string;

    public function salvarImagemBase(int $usuarioId, string $projetoUuid, UploadedFile $arquivo): string;

    public function salvarImagemCamada(int $usuarioId, string $projetoUuid, string $imagemId, UploadedFile $arquivo): string;

    /**
     * @param list<string> $nomesAtivos
     */
    public function removerCamadasObsoletas(int $usuarioId, string $projetoUuid, array $nomesAtivos): void;

    public function removerImagemBase(int $usuarioId, string $projetoUuid, ?string $nomeArquivo): void;

    public function resolverCaminhoArquivo(int $usuarioId, string $projetoUuid, string $nomeArquivo): string;

    public function removerProjeto(int $usuarioId, string $projetoUuid): void;

    public function duplicarProjeto(int $usuarioId, string $origemUuid, string $destinoUuid): void;
}
