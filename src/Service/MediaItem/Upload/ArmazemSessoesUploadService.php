<?php

declare(strict_types=1);

namespace App\Service\MediaItem\Upload;

use App\DataObject\SessaoUploadManual;
use App\Domain\MediaItem\RegrasUploadManual;
use App\Entity\Usuario;
use App\Exception\MediaItem\UploadManualException;

/**
 * Guarda os envios em partes numa pasta oculta dentro do armazenamento de mídia.
 * Ficar no mesmo disco das categorias faz a mudança final ser só um rename, sem copiar gigas,
 * e a pasta sobrevive a deploy. Cada envio tem sessao.json e o arquivo sendo montado.
 */
final readonly class ArmazemSessoesUploadService
{
    private const string PASTA_SESSOES = '.uploads_em_andamento';
    private const string ARQUIVO_ESTADO = 'sessao.json';
    private const string ARQUIVO_DADOS = 'arquivo.parcial';
    private const string PASTA_AGUARDANDO_CATEGORIA = 'aguardando_categoria';
    private const string FORMATO_ID = '/^[a-f0-9]{32}$/';

    public function __construct(
        private string $mediaStoragePath,
        private string $projectDir,
    ) {
    }

    public function criar(Usuario $usuario, string $nome, int $tamanhoBytes, string $tipoMime, ?string $categoriaId, ?int $modificadoEmMs = null, ?string $dataCaptura = null): SessaoUploadManual
    {
        $sessao = new SessaoUploadManual(
            id: bin2hex(random_bytes(16)),
            usuarioId: (int) $usuario->getId(),
            nome: $nome,
            tamanhoBytes: $tamanhoBytes,
            tipoMime: $tipoMime,
            categoriaId: $categoriaId,
            criadaEm: time(),
            modificadoEmMs: $modificadoEmMs,
            dataCaptura: $dataCaptura,
        );

        $pasta = $this->pastaDaSessao($sessao->usuarioId, $sessao->id);
        if (!is_dir($pasta) && !@mkdir($pasta, 0o775, true) && !is_dir($pasta)) {
            throw UploadManualException::falhaAoSalvarArquivoDeUpload();
        }
        touch($pasta.'/'.self::ARQUIVO_DADOS);
        $this->salvar($sessao);

        return $sessao;
    }

    public function buscar(Usuario $usuario, string $id): SessaoUploadManual
    {
        return $this->buscarPorDono((int) $usuario->getId(), $id);
    }

    public function buscarPorDono(int $usuarioId, string $id): SessaoUploadManual
    {
        if (1 !== preg_match(self::FORMATO_ID, $id)) {
            throw UploadManualException::sessaoNaoEncontrada();
        }

        $conteudo = @file_get_contents($this->pastaDaSessao($usuarioId, $id).'/'.self::ARQUIVO_ESTADO);
        if (false === $conteudo) {
            throw UploadManualException::sessaoNaoEncontrada();
        }

        /** @var array<string, mixed> $dados */
        $dados = json_decode($conteudo, true, 4, JSON_THROW_ON_ERROR);

        return SessaoUploadManual::deArray($dados);
    }

    public function salvar(SessaoUploadManual $sessao): void
    {
        $caminho = $this->pastaDaSessao($sessao->usuarioId, $sessao->id).'/'.self::ARQUIVO_ESTADO;
        $temporario = $caminho.'.tmp';
        file_put_contents($temporario, json_encode($sessao->paraArray(), JSON_THROW_ON_ERROR));
        rename($temporario, $caminho);
    }

    /**
     * Grava um pedaço na posição certa do arquivo. Mandar o mesmo pedaço de novo só sobrescreve,
     * então o navegador pode repetir um pedaço que falhou sem estragar o arquivo.
     *
     * @param resource $origem
     */
    public function gravarParte(SessaoUploadManual $sessao, int $indice, $origem): int
    {
        $destino = fopen($this->caminhoDados($sessao), 'c');
        if (false === $destino) {
            throw UploadManualException::falhaAoSalvarArquivoDeUpload();
        }

        try {
            fseek($destino, $indice * RegrasUploadManual::TAMANHO_PARTE_BYTES);
            $gravados = stream_copy_to_stream($origem, $destino, RegrasUploadManual::TAMANHO_PARTE_BYTES + 1);
        } finally {
            fclose($destino);
        }

        if (false === $gravados) {
            throw UploadManualException::falhaAoSalvarArquivoDeUpload();
        }

        return $gravados;
    }

    public function caminhoDados(SessaoUploadManual $sessao): string
    {
        return $this->pastaDaSessao($sessao->usuarioId, $sessao->id).'/'.self::ARQUIVO_DADOS;
    }

    public function tamanhoGravado(SessaoUploadManual $sessao): int
    {
        clearstatcache(true, $this->caminhoDados($sessao));

        return (int) @filesize($this->caminhoDados($sessao));
    }

    public function remover(SessaoUploadManual $sessao): void
    {
        $this->removerPasta($this->pastaDaSessao($sessao->usuarioId, $sessao->id));
    }

    /**
     * Apaga envios abandonados há mais de um dia (aba fechada no meio, internet caiu de vez etc.).
     */
    public function limparAbandonadas(): void
    {
        $limite = time() - RegrasUploadManual::VALIDADE_SESSAO_SEGUNDOS;
        foreach (glob($this->pastaBase().'/[0-9]*/*', GLOB_ONLYDIR) ?: [] as $pasta) {
            $modificadaEm = @filemtime($pasta.'/'.self::ARQUIVO_ESTADO);
            if (false === $modificadaEm || $modificadaEm < $limite) {
                $this->removerPasta($pasta);
            }
        }
    }

    /**
     * Onde ficam os arquivos enviados sem categoria até alguém escolher uma. Fica fora da pasta
     * temporária do sistema para não sumir num deploy, e fora das pastas sincronizadas.
     */
    public function pastaAguardandoCategoria(): string
    {
        $pasta = $this->pastaBase().'/'.self::PASTA_AGUARDANDO_CATEGORIA;
        if (!is_dir($pasta)) {
            @mkdir($pasta, 0o775, true);
        }

        return $pasta;
    }

    public function ehArquivoDoUpload(string $caminho): bool
    {
        return str_contains($caminho, '/'.self::PASTA_SESSOES.'/');
    }

    public function espacoLivreBytes(): int
    {
        $pasta = $this->pastaBase();
        if (!is_dir($pasta)) {
            @mkdir($pasta, 0o775, true);
        }

        return (int) (@disk_free_space($pasta) ?: 0);
    }

    private function pastaDaSessao(int $usuarioId, string $id): string
    {
        return $this->pastaBase().'/'.$usuarioId.'/'.$id;
    }

    private function pastaBase(): string
    {
        $base = str_starts_with($this->mediaStoragePath, '/')
            ? $this->mediaStoragePath
            : rtrim($this->projectDir, '/').'/'.ltrim($this->mediaStoragePath, './');

        return rtrim($base, '/').'/'.self::PASTA_SESSOES;
    }

    private function removerPasta(string $pasta): void
    {
        foreach (array_diff(@scandir($pasta) ?: [], ['.', '..']) as $item) {
            if (is_file($pasta.'/'.$item)) {
                @unlink($pasta.'/'.$item);
            }
        }
        @rmdir($pasta);
    }
}
