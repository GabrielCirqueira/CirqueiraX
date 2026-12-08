<?php

declare(strict_types=1);

namespace App\Service\LetraPainel;

use App\Entity\Usuario;
use App\Exception\Spotify\SpotifyException;
use App\Interface\SpotifyInterface;
use App\Service\Spotify\ObterTokenPlayerSpotifyService;

final readonly class TocarNaFilaLetraPainelService
{
    private const string ESCOPO = 'user-modify-playback-state';

    public function __construct(
        private ObterTokenPlayerSpotifyService $obterTokenService,
        private SpotifyInterface $spotifyClient,
    ) {
    }

    public function executar(Usuario $usuario, string $codigoFaixa): bool
    {
        try {
            $token = $this->obterTokenService->executar($usuario, self::ESCOPO);
            $contexto = $this->spotifyClient->obterContextoReproducao($token);
            if (null === $contexto) {
                return false;
            }

            $this->spotifyClient->tocarNoContexto($token, $contexto, $codigoFaixa);
        } catch (SpotifyException) {
            return false;
        }

        return true;
    }
}
