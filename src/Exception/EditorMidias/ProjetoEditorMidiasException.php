<?php

declare(strict_types=1);

namespace App\Exception\EditorMidias;

use DomainException;

class ProjetoEditorMidiasException extends DomainException
{
    private const int HTTP_BAD_REQUEST = 400;
    private const int HTTP_NOT_FOUND = 404;
    private const int HTTP_CONFLICT = 409;
    private const int HTTP_PAYLOAD_TOO_LARGE = 413;
    private const int HTTP_UNPROCESSABLE = 422;
    private const int HTTP_INTERNAL_ERROR = 500;
    private const int HTTP_INSUFFICIENT_STORAGE = 507;

    public static function projetoNaoEncontrado(): self
    {
        return new self('O projeto do editor de mídias não foi encontrado.', self::HTTP_NOT_FOUND);
    }

    public static function itemNaoEncontrado(): self
    {
        return new self('A mídia não foi encontrada neste projeto.', self::HTTP_NOT_FOUND);
    }

    public static function arquivoNaoEncontrado(): self
    {
        return new self('O arquivo desta mídia não está disponível.', self::HTTP_NOT_FOUND);
    }

    public static function limiteDeItens(int $limite): self
    {
        return new self(sprintf('Um projeto aceita no máximo %d mídias.', $limite), self::HTTP_UNPROCESSABLE);
    }

    public static function tipoNaoSuportado(): self
    {
        return new self('Este tipo de arquivo não pode ser adicionado ao projeto.', self::HTTP_UNPROCESSABLE);
    }

    public static function tamanhoInvalido(): self
    {
        return new self('O tamanho informado para a mídia é inválido.', self::HTTP_UNPROCESSABLE);
    }

    public static function arquivoGrandeDemais(): self
    {
        return new self('O arquivo passa do tamanho máximo aceito.', self::HTTP_PAYLOAD_TOO_LARGE);
    }

    public static function parteInvalida(): self
    {
        return new self('A parte enviada é inválida.', self::HTTP_BAD_REQUEST);
    }

    public static function envioIncompleto(): self
    {
        return new self('O envio da mídia está incompleto. Tente enviar de novo.', self::HTTP_CONFLICT);
    }

    public static function itemJaExiste(): self
    {
        return new self('Esta mídia já foi adicionada ao projeto.', self::HTTP_CONFLICT);
    }

    public static function estadoInvalido(): self
    {
        return new self('O estado enviado para o projeto é inválido.', self::HTTP_UNPROCESSABLE);
    }

    public static function arquivoImagemInvalido(): self
    {
        return new self('O arquivo enviado não é uma imagem válida.', self::HTTP_UNPROCESSABLE);
    }

    public static function semEspaco(): self
    {
        return new self('Não há espaço livre suficiente no servidor.', self::HTTP_INSUFFICIENT_STORAGE);
    }

    public static function falhaAoSalvarArquivo(): self
    {
        return new self('Não foi possível salvar o arquivo da mídia.', self::HTTP_INTERNAL_ERROR);
    }

    public static function falhaAoRemoverArquivos(): self
    {
        return new self('Não foi possível remover os arquivos do projeto.', self::HTTP_INTERNAL_ERROR);
    }
}
