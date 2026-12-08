<?php

declare(strict_types=1);

namespace App\Service\LetraPainel;

use App\Entity\TokenLetraPainel;
use App\Exception\LetraPainel\LetraPainelException;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;

final readonly class LimitarPedidosLetraPainelService
{
    public function __construct(
        private RateLimiterFactoryInterface $letraPainelLimiter,
    ) {
    }

    public function executar(TokenLetraPainel $token): void
    {
        if (!$this->letraPainelLimiter->create($token->uuid()->toRfc4122())->consume()->isAccepted()) {
            throw LetraPainelException::muitosPedidos();
        }
    }
}
