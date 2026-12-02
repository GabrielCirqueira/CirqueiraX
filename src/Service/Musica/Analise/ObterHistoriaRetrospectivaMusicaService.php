<?php

declare(strict_types=1);

namespace App\Service\Musica\Analise;

use App\DataObject\Musica\AlvoAnaliseMusicaDTO;
use App\DataObject\Musica\Retrospectiva\HistoriaRetrospectivaMusicaDTO;
use App\DataObject\Musica\Retrospectiva\MetricasPerfilOuvinteDTO;
use App\DataObject\Musica\Retrospectiva\PerfilOuvinteDTO;
use App\DataObject\Spotify\Analise\ArtistaAnaliseSpotifyDTO;
use App\DataObject\Spotify\Analise\PeriodoAnaliseSpotifyDTO;
use App\DataObject\Spotify\MapaImagensSpotifyDTO;
use App\Domain\Musica\ClassificadorPerfilOuvinte;
use App\Entity\Usuario;
use App\Enum\FiltroFonteMusica;
use App\Enum\RenovacaoCacheAnalise;
use App\Repository\AnaliseReproducaoMusicalRepository;
use App\Service\Spotify\AplicarImagensAnaliseSpotifyService;
use App\Service\Spotify\CacheAnaliseSpotifyService;
use Symfony\Component\Uid\Uuid;

final readonly class ObterHistoriaRetrospectivaMusicaService
{
    private const string CHAVE_CACHE = 'retrospectiva-historia|';
    private const int TAMANHO_CORRIDA = 5;
    private const int TAMANHO_DESCOBERTAS = 5;
    private const int MESES_NO_ANO = 12;
    private const int DIAS_NA_SEMANA = 7;
    private const int POSICAO_TOPO = 1;
    private const int CEM = 100;
    private const int CASAS_PERCENTUAL = 1;
    private const array PERIODOS_DO_DIA = [
        'madrugada' => [0, 5],
        'manha' => [6, 11],
        'tarde' => [12, 17],
        'noite' => [18, 23],
    ];
    private const string PERIODO_MADRUGADA = 'madrugada';

    public function __construct(
        private CacheAnaliseSpotifyService $cacheAnalise,
        private AnaliseReproducaoMusicalRepository $analiseRepository,
        private AplicarImagensAnaliseSpotifyService $aplicarImagensService,
    ) {
    }

    public function executar(Usuario $usuario, FiltroFonteMusica $fonte, int $ano): HistoriaRetrospectivaMusicaDTO
    {
        return $this->cacheAnalise->lembrar(
            $usuario,
            self::CHAVE_CACHE.$ano,
            fn (): HistoriaRetrospectivaMusicaDTO => $this->calcular($usuario, $fonte, PeriodoAnaliseSpotifyDTO::doAno($ano)),
            $fonte,
            RenovacaoCacheAnalise::Continua,
        );
    }

    private function calcular(Usuario $usuario, FiltroFonteMusica $fonte, PeriodoAnaliseSpotifyDTO $periodo): HistoriaRetrospectivaMusicaDTO
    {
        $topArtistas = $this->analiseRepository->listarRankingArtistas($usuario, $periodo, $fonte, self::TAMANHO_CORRIDA);
        $musicasDoMes = $this->analiseRepository->listarRankingMusicasPorMes($usuario, $fonte, self::POSICAO_TOPO, self::POSICAO_TOPO, $periodo);
        $descobertas = array_slice($this->analiseRepository->listarArtistasNovos($usuario, $periodo, $fonte), 0, self::TAMANHO_DESCOBERTAS);
        $horarios = $this->analiseRepository->calcularMapaHorarios($usuario, $periodo, $fonte);
        $sessoes = $this->analiseRepository->calcularSessoes($usuario, $periodo, $fonte);
        $comportamento = $this->resumirComportamento($this->analiseRepository->calcularComportamento($usuario, $periodo, $fonte));
        $repeticao = $this->analiseRepository->contarFaixasPorRepeticao($usuario, $periodo, $fonte);
        $mapa = $this->aplicarImagensService->mapear(
            $usuario,
            array_values(array_filter(array_column($musicasDoMes, 'item'))),
            [...$topArtistas, ...array_column($descobertas, 'artista')],
        );
        $periodosDoDia = $this->somarPeriodosDoDia($horarios);

        return new HistoriaRetrospectivaMusicaDTO(
            corridaArtistas: $this->montarCorrida($usuario, $fonte, $periodo, $topArtistas, $mapa),
            musicaPorMes: $this->montarMusicaPorMes($musicasDoMes, $mapa),
            periodosDoDia: $periodosDoDia,
            diasSemana: $this->somarDiasSemana($horarios),
            comportamento: $comportamento,
            sessoes: [
                'total' => $sessoes['sessoes'],
                'duracaoMediaMinutos' => $sessoes['duracaoMediaMinutos'],
                'maratonaMinutos' => $sessoes['maratonaMinutos'],
                'maratonaInicio' => $sessoes['maratonaInicio'],
                'maratonaFaixas' => $sessoes['maratonaFaixas'],
            ],
            descobertas: array_map(static fn (array $linha): array => [
                'artista' => $linha['artista']->comImagem($mapa),
                'primeira' => $linha['primeira'],
            ], $descobertas),
            repeticao: $repeticao,
            perfil: $this->classificarPerfil($usuario, $fonte, $periodo, $periodosDoDia, $sessoes['duracaoMediaMinutos'], $repeticao, $comportamento),
            posicaoFa: $this->buscarPosicaoFa($usuario, $fonte, $periodo, $topArtistas[0] ?? null),
        );
    }

    /**
     * @param list<ArtistaAnaliseSpotifyDTO> $topArtistas
     *
     * @return list<array{artista: ArtistaAnaliseSpotifyDTO, acumulado: list<int>}>
     */
    private function montarCorrida(
        Usuario $usuario,
        FiltroFonteMusica $fonte,
        PeriodoAnaliseSpotifyDTO $periodo,
        array $topArtistas,
        MapaImagensSpotifyDTO $mapa,
    ): array {
        $corrida = [];
        foreach ($topArtistas as $artista) {
            if (null === $artista->artistaUuid) {
                continue;
            }

            $corrida[] = [
                'artista' => $artista->comImagem($mapa),
                'acumulado' => $this->acumularPorMes($usuario, $fonte, $periodo, Uuid::fromString($artista->artistaUuid)),
            ];
        }

        return $corrida;
    }

    /**
     * @return list<int>
     */
    private function acumularPorMes(Usuario $usuario, FiltroFonteMusica $fonte, PeriodoAnaliseSpotifyDTO $periodo, Uuid $artista): array
    {
        $porMes = array_column(
            $this->analiseRepository->calcularEvolucaoMensal($usuario, $periodo, $fonte, AlvoAnaliseMusicaDTO::doArtista($artista)),
            'minutos',
            'mes',
        );
        $acumulado = [];
        $soma = 0;

        for ($mes = 1; $mes <= self::MESES_NO_ANO; ++$mes) {
            $soma += (int) ($porMes[$mes] ?? 0);
            $acumulado[] = $soma;
        }

        return $acumulado;
    }

    /**
     * @param list<array{ano: int, mes: int, posicao: int, chave: string, item: mixed}> $linhas
     *
     * @return list<array{mes: int, musica: mixed}>
     */
    private function montarMusicaPorMes(array $linhas, MapaImagensSpotifyDTO $mapa): array
    {
        $porMes = array_column($linhas, 'item', 'mes');
        $meses = [];

        for ($mes = 1; $mes <= self::MESES_NO_ANO; ++$mes) {
            $meses[] = ['mes' => $mes, 'musica' => isset($porMes[$mes]) ? $porMes[$mes]->comImagem($mapa) : null];
        }

        return $meses;
    }

    /**
     * @param list<array{diaSemana: int, hora: int, minutos: int, streams: int}> $horarios
     *
     * @return array<string, int>
     */
    private function somarPeriodosDoDia(array $horarios): array
    {
        $periodos = array_fill_keys(array_keys(self::PERIODOS_DO_DIA), 0);

        foreach ($horarios as $celula) {
            $periodos[$this->periodoDaHora($celula['hora'])] += $celula['minutos'];
        }

        return $periodos;
    }

    private function periodoDaHora(int $hora): string
    {
        foreach (self::PERIODOS_DO_DIA as $periodo => [$inicio, $fim]) {
            if ($hora >= $inicio && $hora <= $fim) {
                return $periodo;
            }
        }

        return self::PERIODO_MADRUGADA;
    }

    /**
     * @param list<array{diaSemana: int, hora: int, minutos: int, streams: int}> $horarios
     *
     * @return list<int>
     */
    private function somarDiasSemana(array $horarios): array
    {
        $dias = array_fill(0, self::DIAS_NA_SEMANA, 0);

        foreach ($horarios as $celula) {
            $dias[$celula['diaSemana']] += $celula['minutos'];
        }

        return $dias;
    }

    /**
     * @param array{comDadoPulo: int, puladas: int, comDadoAleatorio: int, aleatorias: int} $comportamento
     *
     * @return array{taxaPuladas: ?float, taxaAleatorio: ?float}
     */
    private function resumirComportamento(array $comportamento): array
    {
        return [
            'taxaPuladas' => $this->percentualOuNulo($comportamento['puladas'], $comportamento['comDadoPulo']),
            'taxaAleatorio' => $this->percentualOuNulo($comportamento['aleatorias'], $comportamento['comDadoAleatorio']),
        ];
    }

    /**
     * @param array<string, int>                                $periodosDoDia
     * @param array{faixasComStream: int, faixasUmaVez: int}    $repeticao
     * @param array{taxaPuladas: ?float, taxaAleatorio: ?float} $comportamento
     */
    private function classificarPerfil(
        Usuario $usuario,
        FiltroFonteMusica $fonte,
        PeriodoAnaliseSpotifyDTO $periodo,
        array $periodosDoDia,
        int $duracaoMediaSessao,
        array $repeticao,
        array $comportamento,
    ): PerfilOuvinteDTO {
        $totais = $this->analiseRepository->calcularTotais($usuario, $periodo, $fonte);
        $minutosTopo = $this->analiseRepository->calcularMinutosTopArtistas($usuario, $periodo, $fonte, self::TAMANHO_CORRIDA);

        return ClassificadorPerfilOuvinte::classificar(new MetricasPerfilOuvinteDTO(
            percentualTopArtistas: $this->percentual($minutosTopo, $totais['minutos']),
            percentualArtistasNovos: $this->percentual($this->analiseRepository->contarArtistasNovos($usuario, $periodo, $fonte), $totais['artistas']),
            percentualFaixasRepetidas: $this->percentual($repeticao['faixasComStream'] - $repeticao['faixasUmaVez'], $repeticao['faixasComStream']),
            percentualMadrugada: $this->percentual($periodosDoDia[self::PERIODO_MADRUGADA], array_sum($periodosDoDia)),
            duracaoMediaSessaoMinutos: (float) $duracaoMediaSessao,
            percentualPuladas: $comportamento['taxaPuladas'],
        ));
    }

    /**
     * @return array{posicao: int, ouvintes: int}|null
     */
    private function buscarPosicaoFa(Usuario $usuario, FiltroFonteMusica $fonte, PeriodoAnaliseSpotifyDTO $periodo, ?ArtistaAnaliseSpotifyDTO $artista): ?array
    {
        if (null === $artista || null === $artista->artistaUuid) {
            return null;
        }

        return $this->analiseRepository->calcularPosicaoEntreOuvintesDoArtista($usuario, $periodo, $fonte, Uuid::fromString($artista->artistaUuid));
    }

    private function percentualOuNulo(int $parte, int $total): ?float
    {
        if (0 === $total) {
            return null;
        }

        return $this->percentual($parte, $total);
    }

    private function percentual(int $parte, int $total): float
    {
        if ($total <= 0) {
            return 0.0;
        }

        return round(($parte / $total) * self::CEM, self::CASAS_PERCENTUAL);
    }
}
