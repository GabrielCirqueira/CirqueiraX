<?php

declare(strict_types=1);

namespace App\Infra\EditorVideo;

use App\DataObject\EditorVideo\EstadoPreviaCorVideoDTO;
use App\DataObject\EditorVideo\SessaoEditorVideo;
use App\Domain\EditorVideo\RegrasEditorVideo;
use App\Entity\Usuario;
use App\Enum\StatusEdicaoVideo;
use App\Exception\EditorVideo\EditorVideoException;
use App\Interface\ArmazemEditorVideoInterface;
use App\Service\MediaItem\Upload\ArmazemSessoesUploadService;

final readonly class ArmazemSessoesEditorVideoClient implements ArmazemEditorVideoInterface
{
    private const string PASTA_BASE_UPLOADS = '.uploads_em_andamento';
    private const string SUBPASTA_EDITOR = 'editor_video';
    private const string SUBPASTA_SAIDAS = 'saidas';
    private const string ARQUIVO_ESTADO = 'sessao.json';
    private const string ARQUIVO_BRUTO = 'origem.parcial';
    private const string ARQUIVO_PREVIA_COR = 'previa_cor.mp4';
    private const string ARQUIVO_ESTADO_PREVIA_COR = 'previa_cor.json';
    private const string FORMATO_ID = '/^[a-f0-9]{32}$/';
    private const int PERMISSAO_DIRETORIO = 0o775;

    public function __construct(
        private string $mediaStoragePath,
        private string $projectDir,
        private ArmazemSessoesUploadService $armazemUpload,
    ) {
    }

    public function criarEnvio(Usuario $usuario, string $nome, int $tamanhoBytes, string $tipoMime, ?int $modificadoEmMs): SessaoEditorVideo
    {
        $sessao = new SessaoEditorVideo(
            id: bin2hex(random_bytes(16)),
            usuarioId: (int) $usuario->getId(),
            nome: $nome,
            tamanhoBytes: $tamanhoBytes,
            tipoMime: $tipoMime,
            criadaEm: time(),
            modificadoEmMs: $modificadoEmMs,
            status: StatusEdicaoVideo::Recebendo,
        );

        $pasta = $this->pastaDaSessao($sessao->usuarioId, $sessao->id);
        $this->garantirDiretorio($pasta);
        touch($pasta.'/'.self::ARQUIVO_BRUTO);
        $this->salvar($sessao);

        return $sessao;
    }

    public function criarDeMidia(Usuario $usuario, string $mediaItemUuid, string $caminhoOrigem, string $nome, int $tamanhoBytes, string $tipoMime): SessaoEditorVideo
    {
        $sessao = new SessaoEditorVideo(
            id: bin2hex(random_bytes(16)),
            usuarioId: (int) $usuario->getId(),
            nome: $nome,
            tamanhoBytes: $tamanhoBytes,
            tipoMime: $tipoMime,
            criadaEm: time(),
            mediaItemOrigemUuid: $mediaItemUuid,
            caminhoOrigemExterno: $caminhoOrigem,
            status: StatusEdicaoVideo::Pronto,
        );

        $this->garantirDiretorio($this->pastaDaSessao($sessao->usuarioId, $sessao->id));
        $this->salvar($sessao);

        return $sessao;
    }

    public function criarDeArquivoExterno(Usuario $usuario, string $caminhoOrigem, string $nome, int $tamanhoBytes, string $tipoMime): SessaoEditorVideo
    {
        $sessao = new SessaoEditorVideo(
            id: bin2hex(random_bytes(16)),
            usuarioId: (int) $usuario->getId(),
            nome: $nome,
            tamanhoBytes: $tamanhoBytes,
            tipoMime: $tipoMime,
            criadaEm: time(),
            caminhoOrigemExterno: $caminhoOrigem,
            status: StatusEdicaoVideo::Pronto,
        );

        $this->garantirDiretorio($this->pastaDaSessao($sessao->usuarioId, $sessao->id));
        $this->salvar($sessao);

        return $sessao;
    }

    public function criarDeProjeto(Usuario $usuario, string $projetoUuid, ?string $mediaItemOrigemUuid, string $caminhoOrigem, string $nome, int $tamanhoBytes, string $tipoMime): SessaoEditorVideo
    {
        $sessao = new SessaoEditorVideo(
            id: bin2hex(random_bytes(16)),
            usuarioId: (int) $usuario->getId(),
            nome: $nome,
            tamanhoBytes: $tamanhoBytes,
            tipoMime: $tipoMime,
            criadaEm: time(),
            mediaItemOrigemUuid: $mediaItemOrigemUuid,
            caminhoOrigemExterno: $caminhoOrigem,
            status: StatusEdicaoVideo::Pronto,
            projetoUuid: $projetoUuid,
        );

        $this->garantirDiretorio($this->pastaDaSessao($sessao->usuarioId, $sessao->id));
        $this->salvar($sessao);

        return $sessao;
    }

    public function buscar(Usuario $usuario, string $id): SessaoEditorVideo
    {
        return $this->buscarPorDono((int) $usuario->getId(), $id);
    }

    public function buscarPorDono(int $usuarioId, string $id): SessaoEditorVideo
    {
        if (1 !== preg_match(self::FORMATO_ID, $id)) {
            throw EditorVideoException::sessaoNaoEncontrada();
        }

        $caminhoEstado = $this->pastaDaSessao($usuarioId, $id).'/'.self::ARQUIVO_ESTADO;
        if (!is_file($caminhoEstado)) {
            throw EditorVideoException::sessaoNaoEncontrada();
        }

        $conteudo = file_get_contents($caminhoEstado);
        if (false === $conteudo) {
            throw EditorVideoException::sessaoNaoEncontrada();
        }

        /** @var array<string, mixed> $dados */
        $dados = json_decode($conteudo, true, 16, JSON_THROW_ON_ERROR);

        return SessaoEditorVideo::deArray($dados);
    }

    public function salvar(SessaoEditorVideo $sessao): void
    {
        $caminho = $this->pastaDaSessao($sessao->usuarioId, $sessao->id).'/'.self::ARQUIVO_ESTADO;
        $temporario = $caminho.'.tmp';
        $escrito = file_put_contents($temporario, json_encode($sessao->paraArray(), JSON_THROW_ON_ERROR));
        if (false === $escrito || !rename($temporario, $caminho)) {
            throw EditorVideoException::falhaAoSalvarArquivo();
        }
    }

    public function gravarParte(SessaoEditorVideo $sessao, int $indice, $origem): int
    {
        $destino = fopen($this->caminhoArquivoBruto($sessao), 'c');
        if (false === $destino) {
            throw EditorVideoException::falhaAoSalvarArquivo();
        }

        try {
            fseek($destino, $indice * RegrasEditorVideo::TAMANHO_PARTE_BYTES);
            $gravados = stream_copy_to_stream($origem, $destino, RegrasEditorVideo::TAMANHO_PARTE_BYTES + 1);
        } finally {
            fclose($destino);
        }

        if (false === $gravados) {
            throw EditorVideoException::falhaAoSalvarArquivo();
        }

        return $gravados;
    }

    public function caminhoArquivoOrigem(SessaoEditorVideo $sessao): string
    {
        if ($sessao->isOrigemExterna() && null !== $sessao->caminhoOrigemExterno) {
            return $sessao->caminhoOrigemExterno;
        }

        return $this->caminhoArquivoBruto($sessao);
    }

    public function criarCaminhoSaidaTemporaria(SessaoEditorVideo $sessao, string $nomeArquivo): string
    {
        $pastaSaidas = $this->pastaDaSessao($sessao->usuarioId, $sessao->id).'/'.self::SUBPASTA_SAIDAS;
        $this->garantirDiretorio($pastaSaidas);

        return $pastaSaidas.'/'.$nomeArquivo;
    }

    public function tamanhoGravado(SessaoEditorVideo $sessao): int
    {
        $caminho = $this->caminhoArquivoBruto($sessao);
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

    public function moverParaAguardandoCategoria(string $caminhoOrigem, string $nomeFinal): string
    {
        $pastaDestino = $this->armazemUpload->pastaAguardandoCategoria();
        $destino = rtrim($pastaDestino, '/').'/'.$nomeFinal;
        if (!rename($caminhoOrigem, $destino)) {
            throw EditorVideoException::falhaAoSalvarArquivo();
        }

        return $destino;
    }

    public function removerArquivoBrutoTemporario(SessaoEditorVideo $sessao): void
    {
        if ($sessao->isOrigemExterna()) {
            return;
        }

        $caminho = $this->caminhoArquivoBruto($sessao);
        if (is_file($caminho)) {
            unlink($caminho);
        }
    }

    public function remover(SessaoEditorVideo $sessao): void
    {
        $this->removerPastaRecursivamente($this->pastaDaSessao($sessao->usuarioId, $sessao->id));
    }

    public function limparAbandonadas(): void
    {
        $limite = time() - RegrasEditorVideo::VALIDADE_SESSAO_SEGUNDOS;
        foreach (glob($this->pastaBase().'/[0-9]*/*', GLOB_ONLYDIR) ?: [] as $pasta) {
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

    public function caminhoPreviaCor(SessaoEditorVideo $sessao): string
    {
        return $this->pastaDaSessao($sessao->usuarioId, $sessao->id).'/'.self::ARQUIVO_PREVIA_COR;
    }

    public function lerEstadoPreviaCor(SessaoEditorVideo $sessao): EstadoPreviaCorVideoDTO
    {
        $caminho = $this->pastaDaSessao($sessao->usuarioId, $sessao->id).'/'.self::ARQUIVO_ESTADO_PREVIA_COR;
        $conteudo = is_file($caminho) ? file_get_contents($caminho) : false;
        if (false === $conteudo) {
            return EstadoPreviaCorVideoDTO::vazio();
        }

        $dados = json_decode($conteudo, true);
        $estado = is_array($dados) ? EstadoPreviaCorVideoDTO::deArray($dados) : EstadoPreviaCorVideoDTO::vazio();
        if ($estado->isPronta() && !is_file($this->caminhoPreviaCor($sessao))) {
            return EstadoPreviaCorVideoDTO::erro();
        }

        return $estado;
    }

    public function salvarEstadoPreviaCor(SessaoEditorVideo $sessao, EstadoPreviaCorVideoDTO $estado): void
    {
        $caminho = $this->pastaDaSessao($sessao->usuarioId, $sessao->id).'/'.self::ARQUIVO_ESTADO_PREVIA_COR;
        $temporario = $caminho.'.tmp';
        $escrito = file_put_contents($temporario, json_encode($estado->paraArray(), JSON_THROW_ON_ERROR));
        if (false === $escrito || !rename($temporario, $caminho)) {
            throw EditorVideoException::falhaAoSalvarArquivo();
        }
    }

    private function caminhoArquivoBruto(SessaoEditorVideo $sessao): string
    {
        return $this->pastaDaSessao($sessao->usuarioId, $sessao->id).'/'.self::ARQUIVO_BRUTO;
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

        return rtrim($base, '/').'/'.self::PASTA_BASE_UPLOADS.'/'.self::SUBPASTA_EDITOR;
    }

    private function garantirDiretorio(string $pasta): void
    {
        if (is_dir($pasta)) {
            return;
        }

        if (!mkdir($pasta, self::PERMISSAO_DIRETORIO, true) && !is_dir($pasta)) {
            throw EditorVideoException::falhaAoSalvarArquivo();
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
