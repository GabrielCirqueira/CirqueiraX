<?php

declare(strict_types=1);

namespace App\Service\EditorImagem;

use App\DataObject\EditorImagem\ArquivoProjetoImagemDTO;
use App\DataObject\EditorImagem\FiltroProjetosImagemDTO;
use App\DataObject\EditorImagem\PaginaProjetosImagemDTO;
use App\Entity\ProjetoEditorImagem;
use App\Entity\Usuario;
use App\Exception\EditorImagem\ProjetoEditorImagemException;
use App\Interface\ArmazenamentoProjetoImagemInterface;
use App\Repository\ProjetoEditorImagemRepository;

final readonly class ConsultarProjetosImagemService
{
    private const string MIME_PADRAO = 'image/png';

    /**
     * @var array<string, string>
     */
    private const array MIME_POR_EXTENSAO = [
        'png' => 'image/png',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'webp' => 'image/webp',
        'gif' => 'image/gif',
    ];

    public function __construct(
        private ProjetoEditorImagemRepository $projetoRepository,
        private ArmazenamentoProjetoImagemInterface $armazenamento,
    ) {}

    public function listarDoUsuario(Usuario $usuario, FiltroProjetosImagemDTO $filtro): PaginaProjetosImagemDTO
    {
        return $this->projetoRepository->paginarDoUsuario($usuario, $filtro);
    }

    public function obterDoUsuario(string $uuid, Usuario $usuario): ProjetoEditorImagem
    {
        $projeto = $this->projetoRepository->buscarDoUsuario($uuid, $usuario);
        if (null === $projeto) {
            throw ProjetoEditorImagemException::naoEncontrado();
        }

        return $projeto;
    }

    public function obterArquivoMiniatura(string $uuid, Usuario $usuario): ArquivoProjetoImagemDTO
    {
        $projeto = $this->obterDoUsuario($uuid, $usuario);
        $nomeArquivo = $projeto->arquivoMiniatura();
        if (null === $nomeArquivo) {
            throw ProjetoEditorImagemException::arquivoNaoEncontrado();
        }

        return $this->montarArquivo($projeto, $usuario, $nomeArquivo);
    }

    public function obterArquivoBase(string $uuid, Usuario $usuario): ArquivoProjetoImagemDTO
    {
        $projeto = $this->obterDoUsuario($uuid, $usuario);
        $nomeArquivo = $projeto->arquivoImagemBase();
        if (null === $nomeArquivo) {
            throw ProjetoEditorImagemException::arquivoNaoEncontrado();
        }

        return $this->montarArquivo($projeto, $usuario, $nomeArquivo);
    }

    public function obterArquivoCamada(string $uuid, string $imagemId, Usuario $usuario): ArquivoProjetoImagemDTO
    {
        $projeto = $this->obterDoUsuario($uuid, $usuario);
        $nomeArquivo = $projeto->arquivoDaCamada($imagemId);
        if (null === $nomeArquivo) {
            throw ProjetoEditorImagemException::arquivoNaoEncontrado();
        }

        return $this->montarArquivo($projeto, $usuario, $nomeArquivo);
    }

    private function montarArquivo(
        ProjetoEditorImagem $projeto,
        Usuario $usuario,
        string $nomeArquivo,
    ): ArquivoProjetoImagemDTO {
        $caminho = $this->armazenamento->resolverCaminhoArquivo(
            (int) $usuario->getId(),
            $projeto->uuidTexto(),
            $nomeArquivo,
        );
        $extensao = strtolower(pathinfo($nomeArquivo, PATHINFO_EXTENSION));
        $mimeType = self::MIME_POR_EXTENSAO[$extensao] ?? self::MIME_PADRAO;

        return new ArquivoProjetoImagemDTO(
            caminhoFisico: $caminho,
            mimeType: $mimeType,
            nomeArquivo: $nomeArquivo,
        );
    }
}
