<?php

declare(strict_types=1);

namespace App\Exception\GoogleFotos;

class GoogleFotosOAuthException extends \DomainException
{
    public static function contaDesconectada(): self
    {
        return new self('A conexão com o Google Fotos expirou ou foi revogada. Reconecte a conta na página Google Fotos; os envios com erro serão reenviados sozinhos.', 401);
    }

    public static function falhaAoRenovarAccessTokenDoGoogle(): self
    {
        return new self('Ocorreu uma falha ao renovar o access token junto à API do Google Fotos.', 400);
    }
}
