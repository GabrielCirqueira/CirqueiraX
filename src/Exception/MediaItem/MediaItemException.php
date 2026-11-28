<?php

declare(strict_types=1);

namespace App\Exception\MediaItem;

class MediaItemException extends \DomainException
{
    public static function midiaNaoEncontradaPorUuid(): self
    {
        return new self('Nenhuma mídia foi encontrada com o UUID informado.', 404);
    }

    public static function categoriaDesejadaNaoDefinida(): self
    {
        return new self('A categoria desejada para a mídia não foi especificada.', 400);
    }

    public static function arquivoDeOrigemNaoEncontrado(): self
    {
        return new self('O arquivo físico de origem da mídia não foi localizado no sistema.', 404);
    }

    public static function transicaoDeStatusInvalida(string $de, string $para): self
    {
        return new self(sprintf('Transição de status inválida de "%s" para "%s".', $de, $para), 422);
    }

    public static function urlOriginalAusenteParaRebaixar(): self
    {
        return new self('Esta mídia não possui URL de origem gravada nos metadados para permitir o download novamente.', 422);
    }

    public static function falhaAoRebaixarMidia(string $motivo): self
    {
        return new self(sprintf('Não foi possível baixar o vídeo novamente: %s', $motivo), 422);
    }

    public static function remocaoDeCategoriaNaoPermitida(): self
    {
        return new self('Só é possível remover a categoria de mídias categorizadas que não estejam baixando, distribuindo ou enviando ao Google Fotos.', 422);
    }

    public static function nenhumItemParaZip(): self
    {
        return new self('Selecione pelo menos um item para baixar.', 422);
    }

    public static function itensDemaisParaZip(int $limite): self
    {
        return new self(sprintf('Dá para baixar até %d itens por vez no .zip.', $limite), 422);
    }

    public static function nenhumArquivoDisponivelParaZip(): self
    {
        return new self('Nenhum dos itens selecionados tem o arquivo disponível no servidor.', 404);
    }

    public static function pedidoZipExpirado(): self
    {
        return new self('Esse pedido de download expirou. Selecione os itens e peça de novo.', 404);
    }
}
