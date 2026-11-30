<?php

declare(strict_types=1);

namespace App\Interface;

interface ArmazemProjetosVideoInterface
{
    public function garantirOrigemProjeto(int $usuarioId, string $projetoUuid, string $caminhoOrigemSessao, string $nomeArquivo): string;

    public function armazenarSaidaProjeto(int $usuarioId, string $projetoUuid, string $caminhoTemporario, string $nomeArquivo): string;

    public function caminhoParaMiniatura(int $usuarioId, string $projetoUuid): string;

    public function caminhoFisico(int $usuarioId, string $projetoUuid, string $nomeRelativo): string;

    public function copiarParaAguardandoCategoria(string $caminhoOrigem, string $nomeFinal): string;

    public function limparSaidasAntigas(int $usuarioId, string $projetoUuid): void;

    public function removerPastaProjeto(int $usuarioId, string $projetoUuid): void;
}
