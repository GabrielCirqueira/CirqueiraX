<?php

declare(strict_types=1);

namespace App\Service\EditorImagem;

use App\DataObject\EditorImagem\RenomearProjetoImagemDTO;
use App\Entity\ProjetoEditorImagem;
use App\Entity\Usuario;
use App\Exception\EditorImagem\ProjetoEditorImagemException;
use App\Interface\ArmazenamentoProjetoImagemInterface;
use App\Repository\ProjetoEditorImagemRepository;
use App\Support\TextoUtil;

final readonly class GerenciarProjetoImagemService
{
    private const string SUFIXO_COPIA = ' (cópia)';

    public function __construct(
        private ProjetoEditorImagemRepository $projetoRepository,
        private ArmazenamentoProjetoImagemInterface $armazenamento,
    ) {}

    public function renomear(string $uuid, RenomearProjetoImagemDTO $dto, Usuario $usuario): ProjetoEditorImagem
    {
        $projeto = $this->buscarProjetoDoUsuario($uuid, $usuario);
        if (TextoUtil::estaEmBranco($dto->titulo())) {
            throw ProjetoEditorImagemException::tituloObrigatorio();
        }

        $projeto->renomear($dto->titulo());
        $this->projetoRepository->salvar($projeto);

        return $projeto;
    }

    public function duplicar(string $uuid, Usuario $usuario): ProjetoEditorImagem
    {
        $original = $this->buscarProjetoDoUsuario($uuid, $usuario);
        $copia = $original->duplicarPara($original->titulo() . self::SUFIXO_COPIA);

        $this->armazenamento->duplicarProjeto(
            (int) $usuario->getId(),
            $original->uuidTexto(),
            $copia->uuidTexto(),
        );
        $this->projetoRepository->salvar($copia);

        return $copia;
    }

    public function apagar(string $uuid, Usuario $usuario): void
    {
        $projeto = $this->buscarProjetoDoUsuario($uuid, $usuario);
        $this->armazenamento->removerProjeto((int) $usuario->getId(), $projeto->uuidTexto());
        $this->projetoRepository->remover($projeto);
    }

    private function buscarProjetoDoUsuario(string $uuid, Usuario $usuario): ProjetoEditorImagem
    {
        $projeto = $this->projetoRepository->buscarDoUsuario($uuid, $usuario);
        if (null === $projeto) {
            throw ProjetoEditorImagemException::naoEncontrado();
        }

        return $projeto;
    }
}
