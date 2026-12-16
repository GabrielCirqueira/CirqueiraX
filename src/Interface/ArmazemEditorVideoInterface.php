<?php

declare(strict_types=1);

namespace App\Interface;

use App\DataObject\EditorVideo\EstadoPreviaCorVideoDTO;
use App\DataObject\EditorVideo\SessaoEditorVideo;
use App\Entity\Usuario;

interface ArmazemEditorVideoInterface
{
    public function criarEnvio(Usuario $usuario, string $nome, int $tamanhoBytes, string $tipoMime, ?int $modificadoEmMs): SessaoEditorVideo;

    public function criarDeMidia(Usuario $usuario, string $mediaItemUuid, string $caminhoOrigem, string $nome, int $tamanhoBytes, string $tipoMime): SessaoEditorVideo;

    public function criarDeArquivoExterno(Usuario $usuario, string $caminhoOrigem, string $nome, int $tamanhoBytes, string $tipoMime): SessaoEditorVideo;

    public function criarDeProjeto(Usuario $usuario, string $projetoUuid, ?string $mediaItemOrigemUuid, string $caminhoOrigem, string $nome, int $tamanhoBytes, string $tipoMime): SessaoEditorVideo;

    public function buscar(Usuario $usuario, string $id): SessaoEditorVideo;

    public function buscarPorDono(int $usuarioId, string $id): SessaoEditorVideo;

    public function salvar(SessaoEditorVideo $sessao): void;

    /**
     * @param resource $origem
     */
    public function gravarParte(SessaoEditorVideo $sessao, int $indice, $origem): int;

    public function caminhoArquivoOrigem(SessaoEditorVideo $sessao): string;

    public function criarCaminhoSaidaTemporaria(SessaoEditorVideo $sessao, string $nomeArquivo): string;

    public function tamanhoGravado(SessaoEditorVideo $sessao): int;

    public function detectarMimeReal(string $caminho): string;

    public function moverParaAguardandoCategoria(string $caminhoOrigem, string $nomeFinal): string;

    public function removerArquivoBrutoTemporario(SessaoEditorVideo $sessao): void;

    public function remover(SessaoEditorVideo $sessao): void;

    public function limparAbandonadas(): void;

    public function espacoLivreBytes(): int;

    public function caminhoPreviaCor(SessaoEditorVideo $sessao): string;

    public function lerEstadoPreviaCor(SessaoEditorVideo $sessao): EstadoPreviaCorVideoDTO;

    public function salvarEstadoPreviaCor(SessaoEditorVideo $sessao, EstadoPreviaCorVideoDTO $estado): void;
}
