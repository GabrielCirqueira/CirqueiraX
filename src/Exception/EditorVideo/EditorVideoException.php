<?php

declare(strict_types=1);

namespace App\Exception\EditorVideo;

final class EditorVideoException extends \DomainException
{
    public static function tipoNaoPermitido(): self
    {
        return new self('Este tipo de arquivo não é aceito no editor de vídeo. Envie MP4, MOV, WebM, MKV, AVI ou 3GP.', 422);
    }

    public static function arquivoVazio(): self
    {
        return new self('O arquivo de vídeo está vazio.', 422);
    }

    public static function arquivoGrandeDemais(): self
    {
        return new self('O arquivo ultrapassa o limite de 10 GB permitido pelo editor de vídeo.', 413);
    }

    public static function semEspacoEmDisco(): self
    {
        return new self('Não há espaço livre suficiente no servidor para processar este vídeo.', 507);
    }

    public static function sessaoNaoEncontrada(): self
    {
        return new self('Sessão de edição de vídeo não encontrada ou expirada.', 404);
    }

    public static function sessaoNaoRecebePartes(): self
    {
        return new self('Esta sessão de edição não está mais recebendo partes do arquivo.', 409);
    }

    public static function parteInvalida(): self
    {
        return new self('A parte enviada do vídeo é inválida ou chegou incompleta.', 422);
    }

    public static function partesFaltando(): self
    {
        return new self('Ainda faltam partes do arquivo de vídeo antes de concluir o envio.', 422);
    }

    public static function conteudoNaoEhVideo(): self
    {
        return new self('O conteúdo do arquivo enviado não corresponde a um vídeo válido.', 422);
    }

    public static function midiaOrigemInvalida(): self
    {
        return new self('A mídia informada não existe, não pertence à sua conta ou não é um vídeo disponível no disco.', 404);
    }

    public static function trechosInvalidos(): self
    {
        return new self('Informe ao menos um trecho válido dentro da duração do vídeo.', 422);
    }

    public static function sessaoIndisponivelParaExportar(): self
    {
        return new self('A sessão precisa concluir o envio do vídeo e não estar renderizando para iniciar uma nova exportação.', 409);
    }

    public static function falhaAoSalvarArquivo(): self
    {
        return new self('Não foi possível salvar os dados temporários do vídeo no servidor.', 500);
    }

    public static function falhaAoInspecionarVideo(): self
    {
        return new self('Não foi possível ler as informações técnicas deste vídeo com o ffprobe.', 422);
    }

    public static function falhaAoRenderizarVideo(): self
    {
        return new self('Ocorreu uma falha ao renderizar o vídeo editado no servidor.', 500);
    }

    public static function projetoNaoEncontrado(): self
    {
        return new self('Projeto de edição de vídeo não encontrado.', 404);
    }

    public static function arquivoSaidaNaoEncontrado(): self
    {
        return new self('Arquivo de vídeo exportado não encontrado no servidor.', 404);
    }

    public static function previaCorIndisponivel(): self
    {
        return new self('A prévia com as cores do vídeo final ainda não está pronta.', 404);
    }

    public static function videoOrigemIndisponivel(): self
    {
        return new self('O vídeo original deste projeto não está mais disponível no servidor.', 404);
    }
}
