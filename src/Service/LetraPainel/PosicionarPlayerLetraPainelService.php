<?php

declare(strict_types=1);

namespace App\Service\LetraPainel;

use App\Entity\Usuario;
use App\Exception\Spotify\SpotifyException;
use App\Interface\SpotifyInterface;
use App\Service\Spotify\ObterTokenPlayerSpotifyService;

final readonly class PosicionarPlayerLetraPainelService
{
    private const string ESCOPO = 'user-modify-playback-state';

    public function __construct(
        private ObterTokenPlayerSpotifyService $obterTokenService,
        private SpotifyInterface $spotifyClient,
    ) {
    }

    public function executar(Usuario $usuario, int $posicaoMs): ?string
    {
        try {
            $this->spotifyClient->posicionar($this->obterTokenService->executar($usuario, self::ESCOPO), $posicaoMs);
        } catch (SpotifyException $excecao) {
            return $excecao->getMessage();
        }

        return null;
    }
}
