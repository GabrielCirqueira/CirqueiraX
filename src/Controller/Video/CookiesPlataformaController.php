<?php

declare(strict_types=1);

namespace App\Controller\Video;

use App\Controller\Common\DefaultController;
use App\Enum\PlataformaCookies;
use App\Exception\Video\CookiesPlataformaException;
use App\Service\Video\Cookies\CookiesPlataformaService;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

/**
 * Cookies de login usados pelo servidor inteiro para baixar vídeos; por isso só o administrador mexe.
 */
#[Route('/api/v1/downloads/cookies', name: 'api_downloads_cookies_')]
#[IsGranted('ROLE_ADMIN')]
final class CookiesPlataformaController extends DefaultController
{
    public function __construct(
        private readonly CookiesPlataformaService $cookiesService,
    ) {
    }

    #[Route('', name: 'listar', methods: ['GET'])]
    public function listar(): Response
    {
        return $this->success($this->cookiesService->listarSituacao());
    }

    #[Route('/{plataforma}', name: 'salvar', methods: ['PUT'])]
    public function salvar(string $plataforma, Request $request): Response
    {
        $dados = json_decode($request->getContent(), true);
        $conteudo = is_array($dados) && is_string($dados['conteudo'] ?? null) ? $dados['conteudo'] : '';

        return $this->success($this->cookiesService->salvar($this->plataforma($plataforma), $conteudo));
    }

    #[Route('/{plataforma}', name: 'remover', methods: ['DELETE'])]
    public function remover(string $plataforma): Response
    {
        $this->cookiesService->remover($this->plataforma($plataforma));

        return $this->noContent();
    }

    private function plataforma(string $valor): PlataformaCookies
    {
        return PlataformaCookies::tryFrom($valor) ?? throw CookiesPlataformaException::plataformaDesconhecida($valor);
    }
}
