<?php

declare(strict_types=1);

namespace App\Service\EditorMidias;

use App\Entity\Usuario;
use App\Enum\FuncionalidadeSistema;
use App\Exception\Usuario\UsuarioException;

final readonly class VerificarAcessoEditorMidiasService
{
    public function exigir(Usuario $usuario): void
    {
        if ($usuario->possuiPermissao(FuncionalidadeSistema::EditorImagem) || $usuario->possuiPermissao(FuncionalidadeSistema::EditorVideo)) {
            return;
        }

        throw UsuarioException::permissaoNegada(FuncionalidadeSistema::EditorImagem->descricao());
    }
}
