<?php

declare(strict_types=1);

namespace App\Service\Spotify;

use App\Entity\Usuario;
use App\Enum\OrigemConsultaSpotify;
use App\Exception\Spotify\SpotifyException;
use App\Repository\ContaSpotifyRepository;

final readonly class ObterTokenPlayerSpotifyService
{
    private const int ESPERA_PADRAO_SEGUNDOS = 30;

    public function __construct(
        private ContaSpotifyRepository $contaSpotifyRepository,
        private ObterTokenValidoSpotifyService $obterTokenValidoService,
        private ControleLimiteSpotifyService $controleLimite,
    ) {
    }

    public function executar(Usuario $usuario, string $escopo): string
    {
        $conta = $this->contaSpotifyRepository->buscarDoUsuario($usuario);
        if (null === $conta || !$conta->isConectada()) {
            throw SpotifyException::contaNaoConectada();
        }

        if (!in_array($escopo, explode(' ', $conta->escopos() ?? ''), true)) {
            throw SpotifyException::permissaoDeReproducaoAusente();
        }

        if ($this->controleLimite->estaBloqueado()) {
            throw SpotifyException::limiteRequisicoesExcedido(self::ESPERA_PADRAO_SEGUNDOS);
        }

        $this->controleLimite->registrarConsulta(OrigemConsultaSpotify::Player);

        return $this->obterTokenValidoService->executar($conta);
    }
}
