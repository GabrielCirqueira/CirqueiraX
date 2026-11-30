<?php

declare(strict_types=1);

namespace App\Exception\EditorImagem;

use DomainException;

class ProjetoEditorImagemException extends DomainException
{
    private const int HTTP_BAD_REQUEST = 400;
    private const int HTTP_NOT_FOUND = 404;
    private const int HTTP_UNPROCESSABLE = 422;
    private const int HTTP_INTERNAL_ERROR = 500;

    public static function naoEncontrado(): self
    {
        return new self('O projeto do editor de imagem não foi encontrado.', self::HTTP_NOT_FOUND);
    }

    public static function tituloObrigatorio(): self
    {
        return new self('Informe um título para salvar o projeto do editor de imagem.', self::HTTP_UNPROCESSABLE);
    }

    public static function estadoCenaInvalido(): self
    {
        return new self('O estado da cena enviado para o projeto do editor de imagem é inválido.', self::HTTP_UNPROCESSABLE);
    }

    public static function dimensoesInvalidas(): self
    {
        return new self('As dimensões informadas para o projeto do editor de imagem são inválidas.', self::HTTP_UNPROCESSABLE);
    }

    public static function arquivoInvalido(): self
    {
        return new self('O arquivo de imagem enviado para o projeto não é uma imagem válida.', self::HTTP_UNPROCESSABLE);
    }

    public static function arquivoNaoEncontrado(): self
    {
        return new self('O arquivo de imagem solicitado neste projeto não foi encontrado.', self::HTTP_NOT_FOUND);
    }

    public static function identificadorCamadaInvalido(): self
    {
        return new self('O identificador da imagem da camada informado é inválido.', self::HTTP_BAD_REQUEST);
    }

    public static function limiteCamadasExcedido(int $limite): self
    {
        return new self(
            sprintf('Um projeto pode conter no máximo %d imagens em camadas.', $limite),
            self::HTTP_UNPROCESSABLE,
        );
    }

    public static function falhaAoSalvarArquivo(): self
    {
        return new self('Não foi possível salvar os arquivos do projeto do editor de imagem.', self::HTTP_INTERNAL_ERROR);
    }

    public static function falhaAoRemoverArquivos(): self
    {
        return new self('Não foi possível remover os arquivos armazenados do projeto.', self::HTTP_INTERNAL_ERROR);
    }

    public static function falhaAoDuplicarArquivos(): self
    {
        return new self('Não foi possível copiar os arquivos ao duplicar o projeto.', self::HTTP_INTERNAL_ERROR);
    }
}
