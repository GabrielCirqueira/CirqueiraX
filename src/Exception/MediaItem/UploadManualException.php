<?php

declare(strict_types=1);

namespace App\Exception\MediaItem;

class UploadManualException extends \DomainException
{
    public static function arquivoUploadNaoInformado(): self
    {
        return new self('O arquivo para upload manual é obrigatório e não foi fornecido.', 400);
    }

    public static function falhaAoSalvarArquivoDeUpload(): self
    {
        return new self('Ocorreu uma falha ao mover e salvar o arquivo de upload no armazenamento temporário.', 500);
    }

    public static function falhaAoCalcularHashDoArquivo(): self
    {
        return new self('Não foi possível calcular o hash SHA-256 do arquivo enviado.', 500);
    }

    public static function tipoNaoPermitido(): self
    {
        return new self('Só dá para enviar fotos (PNG, JPEG, WebP, GIF, HEIC) e vídeos (MP4, MOV, WebM, MKV, AVI, 3GP).', 422);
    }

    public static function arquivoGrandeDemais(): self
    {
        return new self('O arquivo passa do limite de 10 GB por envio.', 422);
    }

    public static function arquivoVazio(): self
    {
        return new self('O arquivo está vazio.', 422);
    }

    public static function semEspacoEmDisco(): self
    {
        return new self('O servidor está sem espaço livre para este arquivo agora.', 507);
    }

    public static function sessaoNaoEncontrada(): self
    {
        return new self('Este envio não existe mais. Envie o arquivo de novo.', 404);
    }

    public static function sessaoNaoRecebePartes(): self
    {
        return new self('Este envio já foi concluído.', 409);
    }

    public static function parteInvalida(): self
    {
        return new self('Pedaço do arquivo fora da ordem ou com tamanho errado.', 422);
    }

    public static function partesFaltando(): self
    {
        return new self('Ainda faltam pedaços do arquivo para concluir o envio.', 409);
    }

    public static function conteudoDiferenteDoTipo(): self
    {
        return new self('O conteúdo do arquivo não é uma foto ou vídeo suportado.', 422);
    }
}
