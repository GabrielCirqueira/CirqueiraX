<?php

declare(strict_types=1);

namespace App\Security;

use App\Entity\TokenLetraPainel;
use App\Entity\Usuario;
use Symfony\Component\Security\Core\User\UserInterface;

final readonly class LetraPainelUser implements UserInterface
{
    public const string PAPEL = 'ROLE_LETRA_PAINEL';

    public function __construct(
        private TokenLetraPainel $token,
    ) {
    }

    public function token(): TokenLetraPainel
    {
        return $this->token;
    }

    public function usuario(): Usuario
    {
        return $this->token->usuario();
    }

    public function getUserIdentifier(): string
    {
        return $this->token->uuid()->toRfc4122();
    }

    /**
     * @return list<string>
     */
    public function getRoles(): array
    {
        return [self::PAPEL];
    }

    public function eraseCredentials(): void
    {
    }
}
