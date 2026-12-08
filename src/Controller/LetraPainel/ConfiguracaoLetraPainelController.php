<?php

declare(strict_types=1);

namespace App\Controller\LetraPainel;

use App\Controller\Common\DefaultController;
use App\DataObject\LetraPainel\GerarTokenLetraPainelDTO;
use App\DataObject\LetraPainel\SalvarPreferenciasLetraPainelDTO;
use App\Entity\Usuario;
use App\Enum\FuncionalidadeSistema;
use App\Security\Attribute\RequerPermissao;
use App\Serializer\LetraPainelSerializer;
use App\Service\LetraPainel\GerarTokenLetraPainelService;
use App\Service\LetraPainel\ListarTokensLetraPainelService;
use App\Service\LetraPainel\PreferenciasLetraPainelService;
use App\Service\LetraPainel\RevogarTokenLetraPainelService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/v1/pronuncia/letra-painel', name: 'api_pronuncia_letra_painel_')]
#[RequerPermissao(FuncionalidadeSistema::Pronuncia)]
final class ConfiguracaoLetraPainelController extends DefaultController
{
    public function __construct(
        private readonly ListarTokensLetraPainelService $listarTokensService,
        private readonly GerarTokenLetraPainelService $gerarTokenService,
        private readonly RevogarTokenLetraPainelService $revogarTokenService,
        private readonly PreferenciasLetraPainelService $preferenciasService,
        private readonly LetraPainelSerializer $serializer,
    ) {
    }

    #[Route('/tokens', name: 'listar_tokens', methods: ['GET'])]
    public function listarTokens(#[CurrentUser] Usuario $usuario): Response
    {
        return $this->success(array_map($this->serializer->serializarToken(...), $this->listarTokensService->executar($usuario)));
    }

    #[Route('/tokens', name: 'gerar_token', methods: ['POST'])]
    public function gerarToken(#[CurrentUser] Usuario $usuario, #[MapRequestPayload] GerarTokenLetraPainelDTO $dto): Response
    {
        $gerado = $this->gerarTokenService->executar($usuario, $dto);

        return $this->created([
            ...$this->serializer->serializarToken($gerado->token),
            'token' => $gerado->textoToken,
        ]);
    }

    #[Route('/tokens/{uuid}', name: 'revogar_token', methods: ['DELETE'])]
    public function revogarToken(#[CurrentUser] Usuario $usuario, string $uuid): Response
    {
        $this->revogarTokenService->executar($usuario, $uuid);

        return $this->success(['revogado' => true]);
    }

    #[Route('/preferencias', name: 'preferencias', methods: ['GET'])]
    public function preferencias(#[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->preferenciasService->obter($usuario));
    }

    #[Route('/preferencias', name: 'salvar_preferencias', methods: ['PUT'])]
    public function salvarPreferencias(#[CurrentUser] Usuario $usuario, #[MapRequestPayload] SalvarPreferenciasLetraPainelDTO $dto): Response
    {
        return $this->success($this->preferenciasService->salvar($usuario, $dto->preferencias));
    }
}
