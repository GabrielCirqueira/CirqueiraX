<?php

declare(strict_types=1);

namespace App\Interface;

use App\DataObject\ConversorVideo\TarefaConversaoVideo;
use App\Entity\Usuario;

interface ArmazemConversaoVideoInterface
{
    public function criarEnvio(Usuario $usuario, string $nome, int $tamanhoBytes, string $tipoMime, ?int $modificadoEmMs): TarefaConversaoVideo;

    public function buscar(Usuario $usuario, string $id): TarefaConversaoVideo;

    public function buscarPorDono(int $usuarioId, string $id): ?TarefaConversaoVideo;

    /**
     * @return list<TarefaConversaoVideo>
     */
    public function listar(Usuario $usuario): array;

    public function salvar(TarefaConversaoVideo $tarefa): void;

    /**
     * @param resource $origem
     */
    public function gravarParte(TarefaConversaoVideo $tarefa, int $indice, $origem): int;

    public function caminhoOrigem(TarefaConversaoVideo $tarefa): string;

    public function caminhoSaida(TarefaConversaoVideo $tarefa, string $nomeArquivo): string;

    public function pastaTrabalho(TarefaConversaoVideo $tarefa): string;

    public function tamanhoGravado(TarefaConversaoVideo $tarefa): int;

    public function detectarMimeReal(string $caminho): string;

    public function tamanhoDoArquivo(string $caminho): int;

    public function definirDataModificacao(string $caminho, int $timestamp): void;

    public function removerSaida(TarefaConversaoVideo $tarefa): void;

    public function remover(TarefaConversaoVideo $tarefa): void;

    public function solicitarCancelamento(TarefaConversaoVideo $tarefa): void;

    public function cancelamentoSolicitado(TarefaConversaoVideo $tarefa): bool;

    public function limparExpiradas(): void;

    public function espacoLivreBytes(): int;
}
