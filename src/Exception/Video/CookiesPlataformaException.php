<?php

declare(strict_types=1);

namespace App\Exception\Video;

use Symfony\Component\HttpFoundation\Response;

final class CookiesPlataformaException extends \DomainException
{
    public static function plataformaDesconhecida(string $plataforma): self
    {
        return new self(sprintf('Rede "%s" não aceita cookies aqui.', $plataforma), Response::HTTP_NOT_FOUND);
    }

    public static function conteudoVazio(): self
    {
        return new self('Cole o conteúdo do arquivo de cookies.', Response::HTTP_UNPROCESSABLE_ENTITY);
    }

    public static function formatoInvalido(): self
    {
        return new self('Não reconheci o formato. Use o cookies.txt (formato Netscape) ou o JSON exportado pela extensão Cookie-Editor.', Response::HTTP_UNPROCESSABLE_ENTITY);
    }

    public static function semCookiesDaRede(string $nomeRede): self
    {
        return new self(sprintf('O arquivo não tem nenhum cookie do %s. Exporte os cookies com o site da rede aberto e logado.', $nomeRede), Response::HTTP_UNPROCESSABLE_ENTITY);
    }

    public static function semLogin(string $nomeRede): self
    {
        return new self(sprintf('Os cookies do %s não têm a conta logada. Entre na sua conta no navegador e exporte de novo.', $nomeRede), Response::HTTP_UNPROCESSABLE_ENTITY);
    }
}
