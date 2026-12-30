<?php

declare(strict_types=1);

namespace App\Exception\ConversorVideo;

final class ConversorVideoException extends \DomainException
{
    public static function tipoNaoPermitido(): self
    {
        return new self('Este tipo de arquivo não é aceito. Envie MP4, MOV, WebM, MKV, AVI, 3GP, WMV, FLV, MPEG ou TS.', 422);
    }

    public static function arquivoVazio(): self
    {
        return new self('O arquivo de vídeo está vazio.', 422);
    }

    public static function arquivoGrandeDemais(): self
    {
        return new self('O arquivo ultrapassa o limite de 3 GB por vídeo.', 413);
    }

    public static function semEspacoEmDisco(): self
    {
        return new self('Não há espaço livre suficiente no servidor para processar este vídeo.', 507);
    }

    public static function tarefaNaoEncontrada(): self
    {
        return new self('Vídeo não encontrado ou expirado. Os arquivos ficam disponíveis por 12 horas.', 404);
    }

    public static function tarefaNaoRecebePartes(): self
    {
        return new self('Este vídeo não está mais recebendo partes do arquivo.', 409);
    }

    public static function parteInvalida(): self
    {
        return new self('A parte enviada do arquivo é inválida.', 422);
    }

    public static function partesFaltando(): self
    {
        return new self('O envio não terminou: faltam partes do arquivo.', 409);
    }

    public static function conteudoNaoEhVideo(): self
    {
        return new self('O conteúdo enviado não é um vídeo válido.', 422);
    }

    public static function falhaAoInspecionar(): self
    {
        return new self('Não foi possível ler as informações deste vídeo. O arquivo pode estar corrompido.', 422);
    }

    public static function falhaAoSalvarArquivo(): self
    {
        return new self('Não foi possível gravar o arquivo no servidor.', 500);
    }

    public static function tarefaNaoPodeIniciar(): self
    {
        return new self('Este vídeo ainda não está pronto ou já está sendo convertido.', 409);
    }

    public static function formatoIncompativelComAcao(): self
    {
        return new self('O formato escolhido não serve para esta ação.', 422);
    }

    public static function corteInvalido(): self
    {
        return new self('O corte é inválido: o início precisa ser menor que o fim e ambos devem estar dentro do vídeo.', 422);
    }

    public static function compressaoExigeRecodificar(): self
    {
        return new self('Para comprimir ou mudar a resolução, escolha H.264 ou H.265 em vez de manter o codec.', 422);
    }

    public static function tamanhoAlvoSomenteComprimir(): self
    {
        return new self('O tamanho alvo só vale para a ação de comprimir.', 422);
    }

    public static function tamanhoAlvoIncompativelComFormato(): self
    {
        return new self('O tamanho alvo funciona com MP4, MKV e MOV. Em WebM, use um perfil de qualidade.', 422);
    }

    public static function tamanhoAlvoMaiorQueOriginal(): self
    {
        return new self('O vídeo já é menor que o tamanho alvo escolhido. Informe um valor menor.', 422);
    }

    public static function tamanhoAlvoPequenoDemais(int $minimoMb): self
    {
        return new self(sprintf('O tamanho alvo é pequeno demais para esta duração. Use pelo menos %d MB ou reduza a resolução.', $minimoMb), 422);
    }

    public static function gifLongoDemais(int $limiteSegundos): self
    {
        return new self(sprintf('O GIF aceita até %d segundos. Use o corte para escolher o trecho.', $limiteSegundos), 422);
    }

    public static function videoSemAudio(): self
    {
        return new self('Este vídeo não tem faixa de áudio para extrair.', 422);
    }

    public static function falhaAoConverter(): self
    {
        return new self('O servidor não conseguiu converter este vídeo. Tente outro formato ou perfil.', 500);
    }

    public static function conversaoCancelada(): self
    {
        return new self('A conversão foi cancelada.', 409);
    }

    public static function saidaIndisponivel(): self
    {
        return new self('O arquivo convertido não está disponível.', 404);
    }
}
