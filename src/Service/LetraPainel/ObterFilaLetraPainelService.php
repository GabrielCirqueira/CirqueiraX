<?php

declare(strict_types=1);

namespace App\Service\LetraPainel;

use App\DataObject\LetraPainel\FilaLetraPainelDTO;
use App\Entity\Usuario;
use App\Exception\Spotify\SpotifyException;
use App\Interface\SpotifyInterface;
use App\Service\Spotify\ObterTokenPlayerSpotifyService;

final readonly class ObterFilaLetraPainelService
{
    private const string ESCOPO = 'user-read-playback-state';

    public function __construct(
        private ObterTokenPlayerSpotifyService $obterTokenService,
        private SpotifyInterface $spotifyClient,
    ) {
    }

    public function executar(Usuario $usuario): FilaLetraPainelDTO
    {
        try {
            $fila = $this->spotifyClient->obterFila($this->obterTokenService->executar($usuario, self::ESCOPO));
        } catch (SpotifyException $excecao) {
            return new FilaLetraPainelDTO($excecao->getMessage());
        }

        return new FilaLetraPainelDTO(null, $fila->codigoAtual, $fila->itens);
    }
}
