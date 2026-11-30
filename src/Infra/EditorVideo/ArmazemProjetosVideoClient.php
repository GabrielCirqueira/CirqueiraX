<?php

declare(strict_types=1);

namespace App\Infra\EditorVideo;

use App\Exception\EditorVideo\EditorVideoException;
use App\Interface\ArmazemProjetosVideoInterface;
use App\Service\MediaItem\Upload\ArmazemSessoesUploadService;

final readonly class ArmazemProjetosVideoClient implements ArmazemProjetosVideoInterface
{
    private const string PASTA_PROJETOS = 'projetos_editor_video';
    private const string SUBPASTA_SAIDAS = 'saidas';
    private const string ARQUIVO_MINIATURA = 'miniatura.jpg';
    private const int PERMISSAO_DIRETORIO = 0o775;

    public function __construct(
        private string $mediaStoragePath,
        private string $projectDir,
        private ArmazemSessoesUploadService $armazemUpload,
    ) {
    }

    public function garantirOrigemProjeto(int $usuarioId, string $projetoUuid, string $caminhoOrigemSessao, string $nomeArquivo): string
    {
        $extensao = strtolower(pathinfo($nomeArquivo, PATHINFO_EXTENSION));
        $extensaoSegura = '' !== $extensao ? $extensao : 'mp4';
        $nomeRelativo = 'origem.'.$extensaoSegura;
        $destino = $this->caminhoFisico($usuarioId, $projetoUuid, $nomeRelativo);
        $this->garantirDiretorio(dirname($destino));

        if (realpath($caminhoOrigemSessao) === realpath($destino)) {
            return $nomeRelativo;
        }

        if (!is_file($destino) && !copy($caminhoOrigemSessao, $destino)) {
            throw EditorVideoException::falhaAoSalvarArquivo();
        }

        return $nomeRelativo;
    }

    public function armazenarSaidaProjeto(int $usuarioId, string $projetoUuid, string $caminhoTemporario, string $nomeArquivo): string
    {
        $nomeRelativo = self::SUBPASTA_SAIDAS.'/'.basename($nomeArquivo);
        $destino = $this->caminhoFisico($usuarioId, $projetoUuid, $nomeRelativo);
        $this->garantirDiretorio(dirname($destino));

        if (!rename($caminhoTemporario, $destino)) {
            if (!copy($caminhoTemporario, $destino)) {
                throw EditorVideoException::falhaAoSalvarArquivo();
            }
            @unlink($caminhoTemporario);
        }

        return $nomeRelativo;
    }

    public function caminhoParaMiniatura(int $usuarioId, string $projetoUuid): string
    {
        $destino = $this->caminhoFisico($usuarioId, $projetoUuid, self::ARQUIVO_MINIATURA);
        $this->garantirDiretorio(dirname($destino));

        return $destino;
    }

    public function caminhoFisico(int $usuarioId, string $projetoUuid, string $nomeRelativo): string
    {
        $limpo = ltrim(str_replace(['..', '\\'], ['', '/'], $nomeRelativo), '/');

        return $this->pastaDoProjeto($usuarioId, $projetoUuid).'/'.$limpo;
    }

    public function copiarParaAguardandoCategoria(string $caminhoOrigem, string $nomeFinal): string
    {
        $pastaDestino = $this->armazemUpload->pastaAguardandoCategoria();
        $destino = rtrim($pastaDestino, '/').'/'.basename($nomeFinal);
        if (!copy($caminhoOrigem, $destino)) {
            throw EditorVideoException::falhaAoSalvarArquivo();
        }

        return $destino;
    }

    public function limparSaidasAntigas(int $usuarioId, string $projetoUuid): void
    {
        $pastaSaidas = $this->pastaDoProjeto($usuarioId, $projetoUuid).'/'.self::SUBPASTA_SAIDAS;
        $this->removerPastaRecursivamente($pastaSaidas);
    }

    public function removerPastaProjeto(int $usuarioId, string $projetoUuid): void
    {
        $this->removerPastaRecursivamente($this->pastaDoProjeto($usuarioId, $projetoUuid));
    }

    private function pastaDoProjeto(int $usuarioId, string $projetoUuid): string
    {
        $base = str_starts_with($this->mediaStoragePath, '/')
            ? $this->mediaStoragePath
            : rtrim($this->projectDir, '/').'/'.ltrim($this->mediaStoragePath, './');

        return rtrim($base, '/').'/'.self::PASTA_PROJETOS.'/'.$usuarioId.'/'.$projetoUuid;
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
