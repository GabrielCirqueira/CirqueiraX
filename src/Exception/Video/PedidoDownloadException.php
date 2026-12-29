<?php

declare(strict_types=1);

namespace App\Exception\Video;

final class PedidoDownloadException extends \DomainException
{
    public static function pedidoNaoEncontrado(): self
    {
        return new self('Pedido de download não encontrado ou expirado.', 404);
    }
}
