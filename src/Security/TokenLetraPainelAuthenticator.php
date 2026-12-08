<?php

declare(strict_types=1);

namespace App\Security;

use App\Enum\FuncionalidadeSistema;
use App\Repository\TokenLetraPainelRepository;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Exception\AuthenticationException;
use Symfony\Component\Security\Core\Exception\CustomUserMessageAuthenticationException;
use Symfony\Component\Security\Http\Authenticator\AbstractAuthenticator;
use Symfony\Component\Security\Http\Authenticator\Passport\Badge\UserBadge;
use Symfony\Component\Security\Http\Authenticator\Passport\Passport;
use Symfony\Component\Security\Http\Authenticator\Passport\SelfValidatingPassport;

final class TokenLetraPainelAuthenticator extends AbstractAuthenticator
{
    public const string CABECALHO = 'X-Letra-Token';
    public const string PREFIXO_ROTAS = '/api/v1/letra-painel/';
    private const string ALGORITMO_HASH = 'sha256';

    public function __construct(
        private readonly TokenLetraPainelRepository $tokenRepository,
    ) {
    }

    public function supports(Request $request): ?bool
    {
        return str_starts_with($request->getPathInfo(), self::PREFIXO_ROTAS) && '' !== (string) $request->headers->get(self::CABECALHO);
    }

    public function authenticate(Request $request): Passport
    {
        $token = $this->tokenRepository->buscarAtivoPorHash(hash(self::ALGORITMO_HASH, (string) $request->headers->get(self::CABECALHO)));
        if (null === $token || !$token->usuario()->possuiPermissao(FuncionalidadeSistema::Pronuncia)) {
            throw new CustomUserMessageAuthenticationException('Token da letra na barra inválido ou revogado. Gere um novo na página Música, em Gerenciar.');
        }

        $agora = new \DateTimeImmutable();
        if ($token->isUsoParaRegistrar($agora)) {
            $this->tokenRepository->salvar($token->registrarUso($agora));
        }

        return new SelfValidatingPassport(new UserBadge(
            $token->uuid()->toRfc4122(),
            static fn (): LetraPainelUser => new LetraPainelUser($token),
        ));
    }

    public function onAuthenticationSuccess(Request $request, TokenInterface $token, string $firewallName): ?Response
    {
        return null;
    }

    public function onAuthenticationFailure(Request $request, AuthenticationException $exception): ?Response
    {
        return new JsonResponse(['success' => false, 'error' => $exception->getMessageKey()], Response::HTTP_UNAUTHORIZED);
    }
}
