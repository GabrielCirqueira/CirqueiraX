<?php

declare(strict_types=1);

namespace App\Controller\LetraPainel;

use App\Controller\Common\DefaultController;
use App\DataObject\LetraPainel\BuscarLetraPainelDTO;
use App\DataObject\LetraPainel\PosicionarPlayerDTO;
use App\DataObject\LetraPainel\SalvarPreferenciasLetraPainelDTO;
use App\DataObject\LetraPainel\TocarNaFilaDTO;
use App\Security\LetraPainelUser;
use App\Serializer\LetraPainelSerializer;
use App\Service\LetraPainel\LimitarPedidosLetraPainelService;
use App\Service\LetraPainel\ObterFilaLetraPainelService;
use App\Service\LetraPainel\ObterLetraPainelService;
use App\Service\LetraPainel\PosicionarPlayerLetraPainelService;
use App\Service\LetraPainel\PreferenciasLetraPainelService;
use App\Service\LetraPainel\TocarNaFilaLetraPainelService;
use App\Service\Pronuncia\TraduzirLetraMusicaService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/v1/letra-painel', name: 'api_letra_painel_')]
final class LetraPainelController extends DefaultController
{
    public function __construct(
        private readonly ObterLetraPainelService $obterLetraService,
        private readonly TraduzirLetraMusicaService $traduzirLetraService,
        private readonly PreferenciasLetraPainelService $preferenciasService,
        private readonly LetraPainelSerializer $serializer,
        private readonly LimitarPedidosLetraPainelService $limitarPedidosService,
        private readonly ObterFilaLetraPainelService $obterFilaService,
        private readonly PosicionarPlayerLetraPainelService $posicionarService,
        private readonly TocarNaFilaLetraPainelService $tocarNaFilaService,
    ) {
    }

    #[Route('/status', name: 'status', methods: ['GET'])]
    public function status(#[CurrentUser] LetraPainelUser $painel): Response
    {
        $this->limitarPedidosService->executar($painel->token());

        return $this->success([
            'usuario' => $painel->usuario()->getNomeCompleto(),
            'aparelho' => $painel->token()->nomeAparelho(),
        ]);
    }

    #[Route('/letra', name: 'letra', methods: ['GET'])]
    public function letra(#[CurrentUser] LetraPainelUser $painel, #[MapQueryString] BuscarLetraPainelDTO $dto): Response
    {
        $this->limitarPedidosService->executar($painel->token());

        return $this->success($this->serializer->serializarLetra($this->obterLetraService->executar($dto)));
    }

    #[Route('/letra/{uuid}/traducao', name: 'traducao', methods: ['POST'])]
    public function traducao(#[CurrentUser] LetraPainelUser $painel, string $uuid): Response
    {
        $this->limitarPedidosService->executar($painel->token());

        return $this->success($this->serializer->serializarLetra($this->traduzirLetraService->executar($uuid)));
    }

    #[Route('/fila', name: 'fila', methods: ['GET'])]
    public function fila(#[CurrentUser] LetraPainelUser $painel): Response
    {
        $this->limitarPedidosService->executar($painel->token());

        return $this->success($this->obterFilaService->executar($painel->usuario()));
    }

    #[Route('/fila/tocar', name: 'tocar_na_fila', methods: ['POST'])]
    public function tocarNaFila(#[CurrentUser] LetraPainelUser $painel, #[MapRequestPayload] TocarNaFilaDTO $dto): Response
    {
        $this->limitarPedidosService->executar($painel->token());

        return $this->success(['tocou' => $this->tocarNaFilaService->executar($painel->usuario(), $dto->codigo)]);
    }

    #[Route('/posicao', name: 'posicao', methods: ['POST'])]
    public function posicao(#[CurrentUser] LetraPainelUser $painel, #[MapRequestPayload] PosicionarPlayerDTO $dto): Response
    {
        $this->limitarPedidosService->executar($painel->token());

        return $this->success(['aviso' => $this->posicionarService->executar($painel->usuario(), $dto->posicaoMs)]);
    }

    #[Route('/preferencias', name: 'preferencias', methods: ['GET'])]
    public function preferencias(#[CurrentUser] LetraPainelUser $painel): Response
    {
        $this->limitarPedidosService->executar($painel->token());

        return $this->success($this->preferenciasService->obter($painel->usuario()));
    }

    #[Route('/preferencias', name: 'salvar_preferencias', methods: ['PUT'])]
    public function salvarPreferencias(#[CurrentUser] LetraPainelUser $painel, #[MapRequestPayload] SalvarPreferenciasLetraPainelDTO $dto): Response
    {
        $this->limitarPedidosService->executar($painel->token());

        return $this->success($this->preferenciasService->salvar($painel->usuario(), $dto->preferencias));
    }
}
