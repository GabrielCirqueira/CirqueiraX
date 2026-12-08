<?php

declare(strict_types=1);

namespace App\Exception\LetraPainel;

final class LetraPainelException extends \DomainException
{
    private const int CODIGO_INVALIDO = 422;
    private const int CODIGO_NAO_ENCONTRADO = 404;
    private const int CODIGO_MUITOS_PEDIDOS = 429;

    public static function limiteDeAparelhos(int $limite): self
    {
        return new self(sprintf('Você já tem %d aparelhos com a letra na barra. Revogue um antes de gerar outro token.', $limite), self::CODIGO_INVALIDO);
    }

    public static function tokenNaoEncontrado(): self
    {
        return new self('Token não encontrado.', self::CODIGO_NAO_ENCONTRADO);
    }

    public static function preferenciaInvalida(string $chave): self
    {
        return new self(sprintf('Valor inválido para a configuração "%s".', $chave), self::CODIGO_INVALIDO);
    }

    public static function muitosPedidos(): self
    {
        return new self('Muitos pedidos em pouco tempo. Tente de novo em instantes.', self::CODIGO_MUITOS_PEDIDOS);
    }
}
