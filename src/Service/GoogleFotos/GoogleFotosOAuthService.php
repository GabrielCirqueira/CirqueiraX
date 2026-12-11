<?php

declare(strict_types=1);

namespace App\Service\GoogleFotos;

use App\Entity\ContaGoogleFotos;
use App\Exception\GoogleFotos\GoogleFotosAPIException;
use App\Exception\GoogleFotos\GoogleFotosOAuthException;
use App\Infra\GoogleOAuth\GoogleOAuthAPI;
use App\Interface\CriptografiaInterface;
use App\Repository\ContaGoogleFotosRepository;

final readonly class GoogleFotosOAuthService
{
    public function __construct(
        private GoogleOAuthAPI $googleOAuthApi,
        private CriptografiaInterface $criptografia,
        private ContaGoogleFotosRepository $contaRepository,
        private string $clientId,
        private string $clientSecret,
    ) {}

    public function obterAccessTokenValido(ContaGoogleFotos $conta): string
    {
        if ($conta->accessTokenEstaValido()) {
            return (string) $conta->accessTokenCache();
        }

        $refreshToken = $this->criptografia->descriptografar($conta->refreshTokenCriptografado());

        try {
            $dadosToken = $this->googleOAuthApi->renovarAccessToken($this->clientId, $this->clientSecret, $refreshToken);
        } catch (GoogleFotosAPIException $erro) {
            if (str_contains($erro->getMessage(), 'invalid_grant') || str_contains((string) $erro->getPrevious()?->getMessage(), 'invalid_grant')) {
                throw GoogleFotosOAuthException::contaDesconectada();
            }

            throw $erro;
        }

        $accessToken = $dadosToken['access_token'] ?? null;
        $expiresIn = (int) ($dadosToken['expires_in'] ?? 3600);

        if (empty($accessToken) || !is_string($accessToken)) {
            throw GoogleFotosOAuthException::falhaAoRenovarAccessTokenDoGoogle();
        }

        $expiraEm = (new \DateTimeImmutable())->modify(sprintf('+%d seconds', $expiresIn));

        $conta->setAccessTokenCache($accessToken, $expiraEm);
        $this->contaRepository->salvar($conta);

        return $accessToken;
    }
}
