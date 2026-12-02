<?php

declare(strict_types=1);

namespace App\Controller\Musica;

use App\Controller\Common\DefaultController;
use App\DataObject\Musica\FiltroFonteRequisicaoDTO;
use App\DataObject\Spotify\Analise\PeriodoAnaliseSpotifyDTO;
use App\Entity\Usuario;
use App\Service\IdentificacaoMusica\ObterConsumoIdentificacaoService;
use App\Service\IdentificacaoMusica\ObterResumoIdentificacaoService;
use App\Service\Musica\Analise\ListarVersoesMusicaService;
use App\Service\Musica\Analise\ObterComparativoServicosMusicaService;
use App\Service\Musica\Analise\ObterDescobertasMusicaService;
use App\Service\Musica\Analise\ObterDetalheArtistaMusicaService;
use App\Service\Musica\Analise\ObterDetalheMusicaService;
use App\Service\Musica\Analise\ObterEvolucaoMensalMusicaService;
use App\Service\Musica\Analise\ObterExtrasPaginaMusicaService;
use App\Service\Musica\Analise\ObterHabitosMusicaService;
use App\Service\Musica\Analise\ObterHistoriaRetrospectivaMusicaService;
use App\Service\Musica\Analise\ObterLinhaDoTempoMusicaService;
use App\Service\Musica\Analise\ObterRecordesMusicaService;
use App\Service\Musica\Analise\ObterRetrospectivaAnualMusicaService;
use App\Service\Musica\Analise\ObterVisaoGeralMusicaService;
use App\Service\Musica\Analise\ResolverAlvoPorNomeService;
use App\Service\Musica\Analise\ResolverPeriodoAnaliseMusicaService;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class MusicaAnaliseController extends DefaultController
{
    private const string PREFIXO = '/api/v1/musica';

    public function __construct(
        private readonly ObterDetalheArtistaMusicaService $obterDetalheArtistaService,
        private readonly ObterDetalheMusicaService $obterDetalheMusicaService,
        private readonly ObterHabitosMusicaService $obterHabitosService,
        private readonly ObterRecordesMusicaService $obterRecordesService,
        private readonly ObterLinhaDoTempoMusicaService $obterLinhaDoTempoService,
        private readonly ObterEvolucaoMensalMusicaService $obterEvolucaoMensalService,
        private readonly ObterDescobertasMusicaService $obterDescobertasService,
        private readonly ObterExtrasPaginaMusicaService $obterExtrasService,
        private readonly ObterRetrospectivaAnualMusicaService $obterRetrospectivaService,
        private readonly ObterHistoriaRetrospectivaMusicaService $obterHistoriaRetrospectivaService,
        private readonly ResolverAlvoPorNomeService $resolverAlvoService,
        private readonly ObterResumoIdentificacaoService $obterResumoIdentificacaoService,
        private readonly ObterConsumoIdentificacaoService $obterConsumoIdentificacaoService,
        private readonly ListarVersoesMusicaService $listarVersoesService,
        private readonly ResolverPeriodoAnaliseMusicaService $resolverPeriodoService,
        private readonly ObterVisaoGeralMusicaService $obterVisaoGeralService,
        private readonly ObterComparativoServicosMusicaService $obterComparativoServicosService,
    ) {
    }

    #[Route(self::PREFIXO.'/visao-geral', name: 'api_musica_visao_geral', methods: ['GET'])]
    public function visaoGeral(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $periodo = PeriodoAnaliseSpotifyDTO::fromRequest($request);

        return $this->success($this->obterVisaoGeralService->executar($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $periodo));
    }

    #[Route(self::PREFIXO.'/ultimas-ouvidas', name: 'api_musica_ultimas_ouvidas', methods: ['GET'])]
    public function ultimasOuvidas(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $antes = $this->textoOpcional($request, 'antes');
        if (null !== $antes && !preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/', $antes)) {
            return $this->error('Informe o cursor no formato AAAA-MM-DD HH:MM:SS.');
        }

        return $this->success($this->obterExtrasService->ultimasOuvidas(
            $usuario,
            FiltroFonteRequisicaoDTO::daRequisicao($request),
            $this->inteiroOpcional($request, 'limite'),
            $antes,
        ));
    }

    #[Route(self::PREFIXO.'/servicos', name: 'api_musica_servicos', methods: ['GET'])]
    public function servicos(#[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->obterComparativoServicosService->executar($usuario));
    }

    #[Route(self::PREFIXO.'/artistas/{uuid}', name: 'api_musica_detalhe_artista', requirements: ['uuid' => '[0-9a-fA-F-]{36}'], methods: ['GET'])]
    public function detalheArtista(string $uuid, Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->obterDetalheArtistaService->executar($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $uuid)->paraArray());
    }

    #[Route(self::PREFIXO.'/artistas/resolver', name: 'api_musica_resolver_artista', methods: ['GET'])]
    public function resolverArtista(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $artista = trim((string) $request->query->get('nome', ''));
        if ('' === $artista) {
            return $this->error('Informe o artista.');
        }

        return $this->success(['uuid' => $this->resolverAlvoService->resolverArtista($usuario, $artista)]);
    }

    #[Route(self::PREFIXO.'/musicas/resolver', name: 'api_musica_resolver_musica', methods: ['GET'])]
    public function resolverMusica(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $nome = trim((string) $request->query->get('nome', ''));
        $artista = trim((string) $request->query->get('artista', ''));
        if ('' === $nome || '' === $artista) {
            return $this->error('Informe a música e o artista.');
        }

        return $this->success(['uuid' => $this->resolverAlvoService->resolverMusica($usuario, $nome, $artista)]);
    }

    #[Route(self::PREFIXO.'/musicas/{uuid}', name: 'api_musica_detalhe_musica', requirements: ['uuid' => '[0-9a-fA-F-]{36}'], methods: ['GET'])]
    public function detalheMusica(string $uuid, Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->obterDetalheMusicaService->executar($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $uuid)->paraArray());
    }

    #[Route(self::PREFIXO.'/musicas/{uuid}/versoes', name: 'api_musica_versoes_musica', requirements: ['uuid' => '[0-9a-fA-F-]{36}'], methods: ['GET'])]
    public function versoesMusica(string $uuid, Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $periodo = $this->resolverPeriodoService->executar(
            $this->textoOpcional($request, 'tipo'),
            $this->inteiroOpcional($request, 'dias'),
            $this->inteiroOpcional($request, 'ano'),
            $this->inteiroOpcional($request, 'mes'),
            $this->textoOpcional($request, 'inicio'),
            $this->textoOpcional($request, 'fim'),
        );

        return $this->success($this->listarVersoesService->executar($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $uuid, $periodo));
    }

    #[Route(self::PREFIXO.'/habitos', name: 'api_musica_habitos', methods: ['GET'])]
    public function habitos(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $periodo = PeriodoAnaliseSpotifyDTO::fromRequest($request);

        return $this->success($this->obterHabitosService->executar($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $periodo)->paraArray());
    }

    #[Route(self::PREFIXO.'/recordes', name: 'api_musica_recordes', methods: ['GET'])]
    public function recordes(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->obterRecordesService->executar($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request))->paraArray());
    }

    #[Route(self::PREFIXO.'/linha-do-tempo', name: 'api_musica_linha_do_tempo', methods: ['GET'])]
    public function linhaDoTempo(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->obterLinhaDoTempoService->executar($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request))->paraArray());
    }

    #[Route(self::PREFIXO.'/evolucao', name: 'api_musica_evolucao', methods: ['GET'])]
    public function evolucao(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $meses = $request->query->has('meses') ? $request->query->getInt('meses') : null;

        return $this->success($this->obterEvolucaoMensalService->executar($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $meses)->paraArray());
    }

    #[Route(self::PREFIXO.'/descobertas', name: 'api_musica_descobertas', methods: ['GET'])]
    public function descobertas(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $periodo = PeriodoAnaliseSpotifyDTO::fromRequest($request);

        return $this->success($this->obterDescobertasService->executar($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $periodo)->paraArray());
    }

    #[Route(self::PREFIXO.'/retrospectiva/{ano<\d{4}>}', name: 'api_musica_retrospectiva', methods: ['GET'])]
    public function retrospectiva(int $ano, Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->obterRetrospectivaService->executar($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $ano)->paraArray());
    }

    #[Route(self::PREFIXO.'/retrospectiva/{ano<\d{4}>}/historia', name: 'api_musica_retrospectiva_historia', methods: ['GET'])]
    public function historiaRetrospectiva(int $ano, Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->obterHistoriaRetrospectivaService->executar($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $ano)->paraArray());
    }

    #[Route(self::PREFIXO.'/rotina', name: 'api_musica_rotina', methods: ['GET'])]
    public function rotina(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $periodo = PeriodoAnaliseSpotifyDTO::fromRequest($request);

        return $this->success($this->obterExtrasService->rotina($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $periodo));
    }

    #[Route(self::PREFIXO.'/sessoes', name: 'api_musica_sessoes', methods: ['GET'])]
    public function sessoes(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $periodo = PeriodoAnaliseSpotifyDTO::fromRequest($request);

        return $this->success($this->obterExtrasService->sessoes($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $periodo));
    }

    #[Route(self::PREFIXO.'/neste-dia', name: 'api_musica_neste_dia', methods: ['GET'])]
    public function nesteDia(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->obterExtrasService->nesteDia(
            $usuario,
            FiltroFonteRequisicaoDTO::daRequisicao($request),
            $this->inteiroOpcional($request, 'mes'),
            $this->inteiroOpcional($request, 'dia'),
        ));
    }

    #[Route(self::PREFIXO.'/saudade', name: 'api_musica_saudade', methods: ['GET'])]
    public function saudade(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $dias = $this->inteiroOpcional($request, 'dias') ?? 90;

        return $this->success($this->obterExtrasService->saudade($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $dias));
    }

    #[Route(self::PREFIXO.'/versoes-alteradas', name: 'api_musica_versoes_alteradas', methods: ['GET'])]
    public function versoesAlteradas(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $periodo = PeriodoAnaliseSpotifyDTO::fromRequest($request);

        return $this->success($this->obterExtrasService->versoesAlteradas($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $periodo));
    }

    #[Route(self::PREFIXO.'/profundidade', name: 'api_musica_profundidade', methods: ['GET'])]
    public function profundidade(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $periodo = PeriodoAnaliseSpotifyDTO::fromRequest($request);

        return $this->success($this->obterExtrasService->profundidade($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $periodo));
    }

    #[Route(self::PREFIXO.'/historico-dia', name: 'api_musica_historico_dia', methods: ['GET'])]
    public function historicoDia(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $data = $this->textoOpcional($request, 'data');
        if (null === $data || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $data)) {
            return $this->error('Informe a data no formato AAAA-MM-DD.');
        }

        return $this->success($this->obterExtrasService->historicoDia($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $data));
    }

    #[Route(self::PREFIXO.'/extremos-dia', name: 'api_musica_extremos_dia', methods: ['GET'])]
    public function extremosDia(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $periodo = PeriodoAnaliseSpotifyDTO::fromRequest($request);

        return $this->success($this->obterExtrasService->extremosDoDia($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $periodo));
    }

    #[Route(self::PREFIXO.'/albuns-sequencia', name: 'api_musica_albuns_sequencia', methods: ['GET'])]
    public function albunsSequencia(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $periodo = PeriodoAnaliseSpotifyDTO::fromRequest($request);

        return $this->success($this->obterExtrasService->albunsEmSequencia($usuario, FiltroFonteRequisicaoDTO::daRequisicao($request), $periodo));
    }

    #[Route(self::PREFIXO.'/identificacao/resumo', name: 'api_musica_identificacao_resumo', methods: ['GET'])]
    public function resumoIdentificacao(#[CurrentUser] Usuario $usuario): Response
    {
        return $this->success($this->obterResumoIdentificacaoService->executar($usuario));
    }

    #[Route(self::PREFIXO.'/identificacao/consumo', name: 'api_musica_identificacao_consumo', methods: ['GET'])]
    public function consumoIdentificacao(Request $request, #[CurrentUser] Usuario $usuario): Response
    {
        $dias = $request->query->has('dias') ? $request->query->getInt('dias') : null;

        return $this->success($this->obterConsumoIdentificacaoService->executar($usuario, $dias));
    }

    private function textoOpcional(Request $request, string $chave): ?string
    {
        $valor = trim((string) $request->query->get($chave, ''));

        return '' === $valor ? null : $valor;
    }

    private function inteiroOpcional(Request $request, string $chave): ?int
    {
        return $request->query->has($chave) ? $request->query->getInt($chave) : null;
    }
}
