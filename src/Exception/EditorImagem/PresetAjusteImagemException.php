<?php

declare(strict_types=1);

namespace App\Exception\EditorImagem;

use DomainException;

class PresetAjusteImagemException extends DomainException
{
    private const int HTTP_NOT_FOUND = 404;
    private const int HTTP_UNPROCESSABLE = 422;

    public static function naoEncontrado(): self
    {
        return new self('Os ajustes salvos não foram encontrados.', self::HTTP_NOT_FOUND);
    }

    public static function ajustesInvalidos(): self
    {
        return new self('Nenhum ajuste válido foi enviado.', self::HTTP_UNPROCESSABLE);
    }

    public static function limiteAtingido(int $limite): self
    {
        return new self(sprintf('Você já tem %d ajustes salvos. Apague algum para salvar outro.', $limite), self::HTTP_UNPROCESSABLE);
    }
}
