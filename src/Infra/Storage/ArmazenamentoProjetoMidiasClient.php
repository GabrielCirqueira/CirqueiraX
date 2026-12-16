<?php

declare(strict_types=1);

namespace App\Infra\Storage;

use App\Exception\EditorMidias\ProjetoEditorMidiasException;
use App\Interface\ArmazenamentoProjetoMidiasInterface;
use Symfony\Component\HttpFoundation\File\Exception\FileException;
use Symfony\Component\HttpFoundation\File\UploadedFile;

final readonly class ArmazenamentoProjetoMidiasClient implements ArmazenamentoProjetoMidiasInterface
{
    private const string PASTA_BASE = '.editor_midias_projetos';
    private const string SUFIXO_ORIGINAL = '.original';
    private const string SUFIXO_EDITADO = '.editado';
    private const string SUFIXO_MINIATURA = '.mini';
    private const string SUFIXO_PARTES = '.partes';
    private const int PERMISSAO_DIRETORIO = 0o775;
    private const string PADRAO_UUID = '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/';

    /**
     * @var list<string>
     */
    private const array MIMES_IMAGEM = ['image/png', 'image/jpeg', 'image/webp'];

    public function __construct(
        private string $mediaStoragePath,
        private string $projectDir,
    ) {}

    public function espacoLivreBytes(): int
    {
        $raiz = $this->resolverRaizStorage();
        $consulta = is_dir($raiz) ? $raiz : dirname($raiz);
        $livre = disk_free_space($consulta);

        return false === $livre ? 0 : (int) $livre;
    }

    public function receberParte(int $usuarioId, string $projetoUuid, string $itemUuid, int $indice, int $tamanhoParte, int $tamanhoTotal, $conteudo): void
    {
        $diretorio = $this->pastaDoProjeto($usuarioId, $projetoUuid);
        $this->garantirDiretorio($diretorio);
        $caminho = $this->caminho($diretorio, $itemUuid, self::SUFIXO_ORIGINAL);
        $inicio = $indice * $tamanhoParte;
        if ($inicio >= $tamanhoTotal) {
            throw ProjetoEditorMidiasException::parteInvalida();
        }

        $limite = min($tamanhoParte, $tamanhoTotal - $inicio);
        $destino = fopen($caminho, 'c+b');
        if (false === $destino) {
            throw ProjetoEditorMidiasException::falhaAoSalvarArquivo();
        }

        try {
            if (0 !== fseek($destino, $inicio)) {
                throw ProjetoEditorMidiasException::falhaAoSalvarArquivo();
            }
            $copiado = stream_copy_to_stream($conteudo, $destino, $limite + 1);
            if (false === $copiado || $copiado > $limite) {
                throw ProjetoEditorMidiasException::parteInvalida();
            }
            if ($copiado !== $limite) {
                throw ProjetoEditorMidiasException::parteInvalida();
            }
            fflush($destino);
        } finally {
            fclose($destino);
        }

        $this->registrarParte($diretorio, $itemUuid, $indice);
    }

    public function totalPartesRecebidas(int $usuarioId, string $projetoUuid, string $itemUuid): int
    {
        $caminho = $this->caminho($this->pastaDoProjeto($usuarioId, $projetoUuid), $itemUuid, self::SUFIXO_PARTES);
        if (!is_file($caminho)) {
            return 0;
        }

        $linhas = file($caminho, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);

        return false === $linhas ? 0 : count(array_unique($linhas));
    }

    public function tamanhoDoOriginal(int $usuarioId, string $projetoUuid, string $itemUuid): int
    {
        $caminho = $this->caminho($this->pastaDoProjeto($usuarioId, $projetoUuid), $itemUuid, self::SUFIXO_ORIGINAL);
        clearstatcache(true, $caminho);
        $tamanho = is_file($caminho) ? filesize($caminho) : false;

        return false === $tamanho ? 0 : $tamanho;
    }

    public function salvarEditado(int $usuarioId, string $projetoUuid, string $itemUuid, UploadedFile $arquivo): void
    {
        $this->validarImagem($arquivo);
        $diretorio = $this->pastaDoProjeto($usuarioId, $projetoUuid);
        $this->garantirDiretorio($diretorio);
        $this->moverArquivo($arquivo, $diretorio, $itemUuid . self::SUFIXO_EDITADO);
    }

    public function removerEditado(int $usuarioId, string $projetoUuid, string $itemUuid): void
    {
        $this->removerArquivoSeExistir($this->caminho($this->pastaDoProjeto($usuarioId, $projetoUuid), $itemUuid, self::SUFIXO_EDITADO));
    }

    public function salvarMiniatura(int $usuarioId, string $projetoUuid, string $itemUuid, UploadedFile $arquivo): void
    {
        $this->validarImagem($arquivo);
        $diretorio = $this->pastaDoProjeto($usuarioId, $projetoUuid);
        $this->garantirDiretorio($diretorio);
        $this->moverArquivo($arquivo, $diretorio, $itemUuid . self::SUFIXO_MINIATURA);
    }

    public function caminhoOriginal(int $usuarioId, string $projetoUuid, string $itemUuid): string
    {
        return $this->resolverExistente($usuarioId, $projetoUuid, $itemUuid, self::SUFIXO_ORIGINAL);
    }

    public function caminhoEditado(int $usuarioId, string $projetoUuid, string $itemUuid): string
    {
        return $this->resolverExistente($usuarioId, $projetoUuid, $itemUuid, self::SUFIXO_EDITADO);
    }

    public function caminhoMiniatura(int $usuarioId, string $projetoUuid, string $itemUuid): string
    {
        return $this->resolverExistente($usuarioId, $projetoUuid, $itemUuid, self::SUFIXO_MINIATURA);
    }

    public function removerItem(int $usuarioId, string $projetoUuid, string $itemUuid): void
    {
        $diretorio = $this->pastaDoProjeto($usuarioId, $projetoUuid);
        foreach ([self::SUFIXO_ORIGINAL, self::SUFIXO_EDITADO, self::SUFIXO_MINIATURA, self::SUFIXO_PARTES] as $sufixo) {
            $this->removerArquivoSeExistir($this->caminho($diretorio, $itemUuid, $sufixo));
        }
    }

    public function removerProjeto(int $usuarioId, string $projetoUuid): void
    {
        $diretorio = $this->pastaDoProjeto($usuarioId, $projetoUuid);
        if (!is_dir($diretorio)) {
            return;
        }

        $entradas = scandir($diretorio);
        if (false !== $entradas) {
            foreach ($entradas as $entrada) {
                if ('.' === $entrada || '..' === $entrada) {
                    continue;
                }
                $this->removerArquivoSeExistir($diretorio . '/' . $entrada);
            }
        }

        if (!rmdir($diretorio)) {
            throw ProjetoEditorMidiasException::falhaAoRemoverArquivos();
        }
    }

    private function registrarParte(string $diretorio, string $itemUuid, int $indice): void
    {
        $registro = fopen($this->caminho($diretorio, $itemUuid, self::SUFIXO_PARTES), 'ab');
        if (false === $registro) {
            throw ProjetoEditorMidiasException::falhaAoSalvarArquivo();
        }

        try {
            if (flock($registro, LOCK_EX)) {
                fwrite($registro, $indice . "\n");
                flock($registro, LOCK_UN);
            }
        } finally {
            fclose($registro);
        }
    }

    private function validarImagem(UploadedFile $arquivo): void
    {
        if (!$arquivo->isValid()) {
            throw ProjetoEditorMidiasException::arquivoImagemInvalido();
        }

        $mime = $arquivo->getMimeType() ?? $arquivo->getClientMimeType();
        if (!in_array($mime, self::MIMES_IMAGEM, true)) {
            throw ProjetoEditorMidiasException::arquivoImagemInvalido();
        }
    }

    private function moverArquivo(UploadedFile $arquivo, string $diretorio, string $nomeArquivo): void
    {
        try {
            $arquivo->move($diretorio, $nomeArquivo);
        } catch (FileException) {
            throw ProjetoEditorMidiasException::falhaAoSalvarArquivo();
        }
    }

    private function resolverExistente(int $usuarioId, string $projetoUuid, string $itemUuid, string $sufixo): string
    {
        $caminho = $this->caminho($this->pastaDoProjeto($usuarioId, $projetoUuid), $itemUuid, $sufixo);
        if (!is_file($caminho) || !is_readable($caminho)) {
            throw ProjetoEditorMidiasException::arquivoNaoEncontrado();
        }

        return $caminho;
    }

    private function caminho(string $diretorio, string $itemUuid, string $sufixo): string
    {
        if (1 !== preg_match(self::PADRAO_UUID, $itemUuid)) {
            throw ProjetoEditorMidiasException::itemNaoEncontrado();
        }

        return $diretorio . '/' . $itemUuid . $sufixo;
    }

    private function removerArquivoSeExistir(string $caminho): void
    {
        if (!is_file($caminho)) {
            return;
        }

        if (!unlink($caminho)) {
            throw ProjetoEditorMidiasException::falhaAoRemoverArquivos();
        }
    }

    private function pastaDoProjeto(int $usuarioId, string $projetoUuid): string
    {
        if (1 !== preg_match(self::PADRAO_UUID, $projetoUuid)) {
            throw ProjetoEditorMidiasException::projetoNaoEncontrado();
        }

        return sprintf('%s/%s/%d/%s', $this->resolverRaizStorage(), self::PASTA_BASE, $usuarioId, $projetoUuid);
    }

    private function resolverRaizStorage(): string
    {
        if (str_starts_with($this->mediaStoragePath, '/')) {
            return rtrim($this->mediaStoragePath, '/');
        }

        $relativo = ltrim($this->mediaStoragePath, './');

        return rtrim($this->projectDir, '/') . '/' . rtrim($relativo, '/');
    }

    private function garantirDiretorio(string $diretorio): void
    {
        if (is_dir($diretorio)) {
            return;
        }

        if (!mkdir($diretorio, self::PERMISSAO_DIRETORIO, true) && !is_dir($diretorio)) {
            throw ProjetoEditorMidiasException::falhaAoSalvarArquivo();
        }
    }
}
