<?php

declare(strict_types=1);

namespace App\Infra\Storage;

use App\Exception\EditorImagem\ProjetoEditorImagemException;
use App\Interface\ArmazenamentoProjetoImagemInterface;
use Symfony\Component\HttpFoundation\File\Exception\FileException;
use Symfony\Component\HttpFoundation\File\UploadedFile;

final readonly class ArmazenamentoProjetoImagemClient implements ArmazenamentoProjetoImagemInterface
{
    private const string PASTA_BASE = '.editor_imagem_projetos';
    private const string PREFIXO_CAMADA = 'camada_';
    private const string PREFIXO_MINIATURA = 'miniatura';
    private const string PREFIXO_BASE = 'base';
    private const string EXTENSAO_PADRAO = 'png';
    private const int PERMISSAO_DIRETORIO = 0o775;
    private const string PADRAO_IDENTIFICADOR = '/^[a-zA-Z0-9_-]{4,64}$/';
    private const string PADRAO_NOME_ARQUIVO = '/^[a-zA-Z0-9._-]{3,128}$/';

    /**
     * @var array<string, string>
     */
    private const array EXTENSAO_POR_MIME = [
        'image/png' => 'png',
        'image/jpeg' => 'jpg',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
    ];

    public function __construct(
        private string $mediaStoragePath,
        private string $projectDir,
    ) {}

    public function salvarMiniatura(int $usuarioId, string $projetoUuid, UploadedFile $arquivo): string
    {
        $extensao = $this->validarEExtrairExtensao($arquivo);
        $diretorio = $this->pastaDoProjeto($usuarioId, $projetoUuid);
        $this->garantirDiretorio($diretorio);
        $this->removerPorPrefixo($diretorio, self::PREFIXO_MINIATURA . '.');

        return $this->moverArquivo($arquivo, $diretorio, sprintf('%s.%s', self::PREFIXO_MINIATURA, $extensao));
    }

    public function salvarImagemBase(int $usuarioId, string $projetoUuid, UploadedFile $arquivo): string
    {
        $extensao = $this->validarEExtrairExtensao($arquivo);
        $diretorio = $this->pastaDoProjeto($usuarioId, $projetoUuid);
        $this->garantirDiretorio($diretorio);
        $this->removerPorPrefixo($diretorio, self::PREFIXO_BASE . '.');

        return $this->moverArquivo($arquivo, $diretorio, sprintf('%s.%s', self::PREFIXO_BASE, $extensao));
    }

    public function salvarImagemCamada(
        int $usuarioId,
        string $projetoUuid,
        string $imagemId,
        UploadedFile $arquivo,
    ): string {
        if (1 !== preg_match(self::PADRAO_IDENTIFICADOR, $imagemId)) {
            throw ProjetoEditorImagemException::identificadorCamadaInvalido();
        }

        $extensao = $this->validarEExtrairExtensao($arquivo);
        $diretorio = $this->pastaDoProjeto($usuarioId, $projetoUuid);
        $this->garantirDiretorio($diretorio);
        $prefixo = self::PREFIXO_CAMADA . $imagemId . '.';
        $this->removerPorPrefixo($diretorio, $prefixo);

        return $this->moverArquivo($arquivo, $diretorio, sprintf('%s%s.%s', self::PREFIXO_CAMADA, $imagemId, $extensao));
    }

    /**
     * @param list<string> $nomesAtivos
     */
    public function removerCamadasObsoletas(int $usuarioId, string $projetoUuid, array $nomesAtivos): void
    {
        $diretorio = $this->pastaDoProjeto($usuarioId, $projetoUuid);
        if (!is_dir($diretorio)) {
            return;
        }

        $entradas = scandir($diretorio);
        if (false === $entradas) {
            return;
        }

        foreach ($entradas as $entrada) {
            if (!str_starts_with($entrada, self::PREFIXO_CAMADA)) {
                continue;
            }
            if (in_array($entrada, $nomesAtivos, true)) {
                continue;
            }
            $this->removerArquivoSeExistir($diretorio . '/' . $entrada);
        }
    }

    public function removerImagemBase(int $usuarioId, string $projetoUuid, ?string $nomeArquivo): void
    {
        if (null === $nomeArquivo || '' === $nomeArquivo) {
            return;
        }

        $diretorio = $this->pastaDoProjeto($usuarioId, $projetoUuid);
        $this->removerArquivoSeExistir($diretorio . '/' . basename($nomeArquivo));
    }

    public function resolverCaminhoArquivo(int $usuarioId, string $projetoUuid, string $nomeArquivo): string
    {
        if (1 !== preg_match(self::PADRAO_NOME_ARQUIVO, $nomeArquivo) || str_contains($nomeArquivo, '..')) {
            throw ProjetoEditorImagemException::arquivoNaoEncontrado();
        }

        $caminho = $this->pastaDoProjeto($usuarioId, $projetoUuid) . '/' . $nomeArquivo;
        if (!is_file($caminho) || !is_readable($caminho)) {
            throw ProjetoEditorImagemException::arquivoNaoEncontrado();
        }

        return $caminho;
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
            throw ProjetoEditorImagemException::falhaAoRemoverArquivos();
        }
    }

    public function duplicarProjeto(int $usuarioId, string $origemUuid, string $destinoUuid): void
    {
        $origem = $this->pastaDoProjeto($usuarioId, $origemUuid);
        if (!is_dir($origem)) {
            return;
        }

        $destino = $this->pastaDoProjeto($usuarioId, $destinoUuid);
        $this->garantirDiretorio($destino);

        $entradas = scandir($origem);
        if (false === $entradas) {
            throw ProjetoEditorImagemException::falhaAoDuplicarArquivos();
        }

        foreach ($entradas as $entrada) {
            if ('.' === $entrada || '..' === $entrada) {
                continue;
            }
            $caminhoOrigem = $origem . '/' . $entrada;
            if (!is_file($caminhoOrigem)) {
                continue;
            }
            if (!copy($caminhoOrigem, $destino . '/' . $entrada)) {
                throw ProjetoEditorImagemException::falhaAoDuplicarArquivos();
            }
        }
    }

    private function validarEExtrairExtensao(UploadedFile $arquivo): string
    {
        if (!$arquivo->isValid()) {
            throw ProjetoEditorImagemException::arquivoInvalido();
        }

        $mime = $arquivo->getMimeType() ?? $arquivo->getClientMimeType();
        if (!isset(self::EXTENSAO_POR_MIME[$mime])) {
            throw ProjetoEditorImagemException::arquivoInvalido();
        }

        return self::EXTENSAO_POR_MIME[$mime] ?? self::EXTENSAO_PADRAO;
    }

    private function moverArquivo(UploadedFile $arquivo, string $diretorio, string $nomeArquivo): string
    {
        try {
            $arquivo->move($diretorio, $nomeArquivo);
        } catch (FileException) {
            throw ProjetoEditorImagemException::falhaAoSalvarArquivo();
        }

        return $nomeArquivo;
    }

    private function removerPorPrefixo(string $diretorio, string $prefixo): void
    {
        $entradas = scandir($diretorio);
        if (false === $entradas) {
            return;
        }

        foreach ($entradas as $entrada) {
            if (str_starts_with($entrada, $prefixo)) {
                $this->removerArquivoSeExistir($diretorio . '/' . $entrada);
            }
        }
    }

    private function removerArquivoSeExistir(string $caminho): void
    {
        if (!is_file($caminho)) {
            return;
        }

        if (!unlink($caminho)) {
            throw ProjetoEditorImagemException::falhaAoRemoverArquivos();
        }
    }

    private function pastaDoProjeto(int $usuarioId, string $projetoUuid): string
    {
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
            throw ProjetoEditorImagemException::falhaAoSalvarArquivo();
        }
    }
}
