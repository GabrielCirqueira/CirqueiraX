<?php

declare(strict_types=1);

namespace App\Infra\ConversorVideo;

use App\DataObject\ConversorVideo\TarefaConversaoVideo;
use App\Domain\ConversorVideo\RegrasConversaoVideo;
use App\Entity\Usuario;
use App\Enum\StatusTarefaConversaoVideo;
use App\Exception\ConversorVideo\ConversorVideoException;
use App\Interface\ArmazemConversaoVideoInterface;

final readonly class ArmazemTarefasConversaoVideoClient implements ArmazemConversaoVideoInterface
{
    private const string PASTA_BASE_UPLOADS = '.uploads_em_andamento';
    private const string SUBPASTA = 'conversor_video';
    private const string SUBPASTA_SAIDA = 'saida';
    private const string ARQUIVO_ESTADO = 'tarefa.json';
    private const string ARQUIVO_BRUTO = 'origem.parcial';
    private const string ARQUIVO_CANCELAR = 'cancelar.flag';
    private const string FORMATO_ID = '/^[a-f0-9]{32}$/';
    private const int PERMISSAO_DIRETORIO = 0o775;
    private const int PROFUNDIDADE_JSON = 16;

    public function __construct(
        private string $mediaStoragePath,
        private string $projectDir,
    ) {
    }

    public function criarEnvio(Usuario $usuario, string $nome, int $tamanhoBytes, string $tipoMime, ?int $modificadoEmMs): TarefaConversaoVideo
    {
        $tarefa = new TarefaConversaoVideo(
            id: bin2hex(random_bytes(16)),
            usuarioId: (int) $usuario->getId(),
            nome: $nome,
            tamanhoBytes: $tamanhoBytes,
            tipoMime: $tipoMime,
            criadaEm: time(),
            modificadoEmMs: $modificadoEmMs,
        );
        $pasta = $this->pastaDaTarefa($tarefa->usuarioId, $tarefa->id);
        $this->garantirDiretorio($pasta);
        touch($pasta.'/'.self::ARQUIVO_BRUTO);
        $this->salvar($tarefa);

        return $tarefa;
    }

    public function buscar(Usuario $usuario, string $id): TarefaConversaoVideo
    {
        return $this->buscarPorDono((int) $usuario->getId(), $id) ?? throw ConversorVideoException::tarefaNaoEncontrada();
    }

    public function buscarPorDono(int $usuarioId, string $id): ?TarefaConversaoVideo
    {
        if (1 !== preg_match(self::FORMATO_ID, $id)) {
            return null;
        }

        return $this->lerEstado($this->pastaDaTarefa($usuarioId, $id).'/'.self::ARQUIVO_ESTADO);
    }

    public function listar(Usuario $usuario): array
    {
        $tarefas = [];
        foreach (glob($this->pastaBase().'/'.(int) $usuario->getId().'/*', GLOB_ONLYDIR) ?: [] as $pasta) {
            $tarefa = $this->lerEstado($pasta.'/'.self::ARQUIVO_ESTADO);
            if (null !== $tarefa) {
                $tarefas[] = $tarefa;
            }
        }
        usort($tarefas, static fn (TarefaConversaoVideo $a, TarefaConversaoVideo $b): int => $b->criadaEm <=> $a->criadaEm);

        return $tarefas;
    }

    public function salvar(TarefaConversaoVideo $tarefa): void
    {
        $tarefa->atualizadaEm = time();
        $caminho = $this->pastaDaTarefa($tarefa->usuarioId, $tarefa->id).'/'.self::ARQUIVO_ESTADO;
        $temporario = $caminho.'.tmp';
        $escrito = file_put_contents($temporario, json_encode($tarefa->paraArray(), JSON_THROW_ON_ERROR));
        if (false === $escrito || !rename($temporario, $caminho)) {
            throw ConversorVideoException::falhaAoSalvarArquivo();
        }
    }

    public function gravarParte(TarefaConversaoVideo $tarefa, int $indice, $origem): int
    {
        $destino = fopen($this->caminhoOrigem($tarefa), 'c');
        if (false === $destino) {
            throw ConversorVideoException::falhaAoSalvarArquivo();
        }

        try {
            fseek($destino, $indice * RegrasConversaoVideo::TAMANHO_PARTE_BYTES);
            $gravados = stream_copy_to_stream($origem, $destino, RegrasConversaoVideo::TAMANHO_PARTE_BYTES + 1);
        } finally {
            fclose($destino);
        }

        if (false === $gravados) {
            throw ConversorVideoException::falhaAoSalvarArquivo();
        }

        return $gravados;
    }

    public function caminhoOrigem(TarefaConversaoVideo $tarefa): string
    {
        return $this->pastaDaTarefa($tarefa->usuarioId, $tarefa->id).'/'.self::ARQUIVO_BRUTO;
    }

    public function caminhoSaida(TarefaConversaoVideo $tarefa, string $nomeArquivo): string
    {
        $pasta = $this->pastaDaTarefa($tarefa->usuarioId, $tarefa->id).'/'.self::SUBPASTA_SAIDA;
        $this->garantirDiretorio($pasta);

        return $pasta.'/'.$nomeArquivo;
    }

    public function pastaTrabalho(TarefaConversaoVideo $tarefa): string
    {
        return $this->pastaDaTarefa($tarefa->usuarioId, $tarefa->id);
    }

    public function tamanhoGravado(TarefaConversaoVideo $tarefa): int
    {
        $caminho = $this->caminhoOrigem($tarefa);
        clearstatcache(true, $caminho);

        return is_file($caminho) ? (int) filesize($caminho) : 0;
    }

    public function detectarMimeReal(string $caminho): string
    {
        if (!is_file($caminho)) {
            return '';
        }
        $mime = mime_content_type($caminho);

        return is_string($mime) ? $mime : '';
    }

    public function tamanhoDoArquivo(string $caminho): int
    {
        clearstatcache(true, $caminho);

        return is_file($caminho) ? (int) filesize($caminho) : 0;
    }

    public function definirDataModificacao(string $caminho, int $timestamp): void
    {
        if (is_file($caminho)) {
            touch($caminho, $timestamp);
        }
    }

    public function removerSaida(TarefaConversaoVideo $tarefa): void
    {
        $this->removerPastaRecursivamente($this->pastaDaTarefa($tarefa->usuarioId, $tarefa->id).'/'.self::SUBPASTA_SAIDA);
    }

    public function remover(TarefaConversaoVideo $tarefa): void
    {
        $this->removerPastaRecursivamente($this->pastaDaTarefa($tarefa->usuarioId, $tarefa->id));
    }

    public function solicitarCancelamento(TarefaConversaoVideo $tarefa): void
    {
        touch($this->pastaDaTarefa($tarefa->usuarioId, $tarefa->id).'/'.self::ARQUIVO_CANCELAR);
    }

    public function cancelamentoSolicitado(TarefaConversaoVideo $tarefa): bool
    {
        $caminho = $this->pastaDaTarefa($tarefa->usuarioId, $tarefa->id).'/'.self::ARQUIVO_CANCELAR;
        clearstatcache(true, $caminho);

        return is_file($caminho);
    }

    public function limparExpiradas(): void
    {
        $limite = time() - RegrasConversaoVideo::VALIDADE_SEGUNDOS;
        foreach (glob($this->pastaBase().'/[0-9]*/*', GLOB_ONLYDIR) ?: [] as $pasta) {
            $tarefa = $this->lerEstado($pasta.'/'.self::ARQUIVO_ESTADO);
            if (null !== $tarefa && StatusTarefaConversaoVideo::Processando === $tarefa->status) {
                continue;
            }
            $caminhoEstado = $pasta.'/'.self::ARQUIVO_ESTADO;
            $modificadaEm = is_file($caminhoEstado) ? filemtime($caminhoEstado) : false;
            if (false === $modificadaEm || $modificadaEm < $limite) {
                $this->removerPastaRecursivamente($pasta);
            }
        }
    }

    public function espacoLivreBytes(): int
    {
        $pasta = $this->pastaBase();
        $this->garantirDiretorio($pasta);
        $livre = disk_free_space($pasta);

        return false === $livre ? 0 : (int) $livre;
    }

    private function lerEstado(string $caminho): ?TarefaConversaoVideo
    {
        if (!is_file($caminho)) {
            return null;
        }
        $conteudo = file_get_contents($caminho);
        if (false === $conteudo) {
            return null;
        }

        try {
            /** @var array<string, mixed> $dados */
            $dados = json_decode($conteudo, true, self::PROFUNDIDADE_JSON, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            return null;
        }

        return TarefaConversaoVideo::deArray($dados);
    }

    private function pastaDaTarefa(int $usuarioId, string $id): string
    {
        return $this->pastaBase().'/'.$usuarioId.'/'.$id;
    }

    private function pastaBase(): string
    {
        $base = str_starts_with($this->mediaStoragePath, '/')
            ? $this->mediaStoragePath
            : rtrim($this->projectDir, '/').'/'.ltrim($this->mediaStoragePath, './');

        return rtrim($base, '/').'/'.self::PASTA_BASE_UPLOADS.'/'.self::SUBPASTA;
    }

    private function garantirDiretorio(string $pasta): void
    {
        if (is_dir($pasta)) {
            return;
        }
        if (!mkdir($pasta, self::PERMISSAO_DIRETORIO, true) && !is_dir($pasta)) {
            throw ConversorVideoException::falhaAoSalvarArquivo();
        }
    }

    private function removerPastaRecursivamente(string $pasta): void
    {
        if (!is_dir($pasta)) {
            return;
        }
        $itens = scandir($pasta);
        if (false === $itens) {
            return;
        }
        foreach (array_diff($itens, ['.', '..']) as $item) {
            $caminho = $pasta.'/'.$item;
            if (is_dir($caminho)) {
                $this->removerPastaRecursivamente($caminho);
                continue;
            }
            if (is_file($caminho)) {
                unlink($caminho);
            }
        }
        rmdir($pasta);
    }
}
