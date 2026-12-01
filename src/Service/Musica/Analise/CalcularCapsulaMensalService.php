<?php

declare(strict_types=1);

namespace App\Service\Musica\Analise;

use App\DataObject\Spotify\Analise\ArtistaAnaliseSpotifyDTO;
use App\DataObject\Spotify\Analise\MusicaAnaliseSpotifyDTO;
use App\DataObject\Spotify\Analise\PeriodoAnaliseSpotifyDTO;
use App\DataObject\Spotify\Analise\RepeticaoDiariaSpotifyDTO;
use App\DataObject\Spotify\CapsulaMensalSpotifyDTO;
use App\DataObject\Spotify\ItemRankingArtistaCapsulaDTO;
use App\DataObject\Spotify\ItemRankingArtistaDTO;
use App\DataObject\Spotify\ItemRankingMusicaCapsulaDTO;
use App\DataObject\Spotify\ItemRankingMusicaDTO;
use App\DataObject\Spotify\PeriodoMesSpotifyDTO;
use App\Entity\Usuario;
use App\Enum\FiltroFonteMusica;
use App\Repository\AnaliseReproducaoMusicalRepository;
use App\Service\Spotify\CalcularSequenciasSpotifyService;
use DateTimeImmutable;

final readonly class CalcularCapsulaMensalService
{
    private const int LIMITE_TOP_MUSICAS = 10;
    private const int LIMITE_TOP5_HISTORICO = 5;
    private const int LIMITE_TOP_ARTISTAS = 10;
    private const int LIMITE_TOP_ALBUNS = 5;
    private const int MESES_RETROATIVOS_TOP5 = 6;
    private const int LIMITE_COMPARACAO = 50;
    private const array MESES_NOMES = [
        1 => 'Janeiro',
        2 => 'Fevereiro',
        3 => 'Março',
        4 => 'Abril',
        5 => 'Maio',
        6 => 'Junho',
        7 => 'Julho',
        8 => 'Agosto',
        9 => 'Setembro',
        10 => 'Outubro',
        11 => 'Novembro',
        12 => 'Dezembro',
    ];

    public function __construct(
        private AnaliseReproducaoMusicalRepository $analiseRepository,
        private CalcularSequenciasSpotifyService $calcularSequenciasService,
    ) {}

    public function executar(Usuario $usuario, FiltroFonteMusica $fonte, int $ano, int $mes): CapsulaMensalSpotifyDTO
    {
        $periodo = PeriodoMesSpotifyDTO::criar($ano, $mes);
        $periodoAnterior = $periodo->mesAnterior();
        $periodoAnalise = PeriodoAnaliseSpotifyDTO::doMes($ano, $mes);
        $periodoAnteriorAnalise = PeriodoAnaliseSpotifyDTO::doMes($periodoAnterior->ano(), $periodoAnterior->mes());

        $totaisMes = $this->analiseRepository->calcularTotais($usuario, $periodoAnalise, $fonte);
        $totaisMesAnterior = $this->analiseRepository->calcularTotais($usuario, $periodoAnteriorAnalise, $fonte);

        $variacaoFaixasPercentual = $this->calcularVariacaoPercentual($totaisMes['musicas'], $totaisMesAnterior['musicas']);
        $variacaoMinutosPercentual = $this->calcularVariacaoPercentual($totaisMes['minutos'], $totaisMesAnterior['minutos']);
        $variacaoStreamsPercentual = $this->calcularVariacaoPercentual($totaisMes['streams'], $totaisMesAnterior['streams']);

        $rankingMusicas = $this->rankingMusicas($usuario, $fonte, $periodo, self::LIMITE_TOP_MUSICAS);
        $rankingMusicasAnterior = $this->rankingMusicas($usuario, $fonte, $periodoAnterior, self::LIMITE_COMPARACAO);

        /** @var array<string, int> $posicoesMusicasAnterior */
        $posicoesMusicasAnterior = [];
        foreach ($rankingMusicasAnterior as $indice => $item) {
            $posicoesMusicasAnterior[$item->chaveIdentificacao()] = $indice + 1;
        }

        /** @var array<string, int> $historicoTop5Meses */
        $historicoTop5Meses = $this->calcularMesesNoTop5(
            $usuario,
            $fonte,
            $periodo,
            array_slice($rankingMusicas, 0, self::LIMITE_TOP5_HISTORICO),
        );

        $topMusicasCapsula = [];
        foreach ($rankingMusicas as $indice => $musica) {
            $posicaoAtual = $indice + 1;
            $chave = $musica->chaveIdentificacao();
            $posicaoAnterior = $posicoesMusicasAnterior[$chave] ?? null;

            $isEstreia = null === $posicaoAnterior;
            $movimento = null !== $posicaoAnterior ? ($posicaoAnterior - $posicaoAtual) : null;
            $mesesNoTop5 = $historicoTop5Meses[$chave] ?? 1;

            $topMusicasCapsula[] = new ItemRankingMusicaCapsulaDTO(
                posicao: $posicaoAtual,
                codigoFaixa: $musica->codigoFaixa(),
                nomeFaixa: $musica->nomeFaixa(),
                artistaPrincipal: $musica->artistaPrincipal(),
                album: $musica->album(),
                totalStreams: $musica->totalStreams(),
                totalMinutos: $musica->totalMinutos(),
                movimento: $movimento,
                isEstreia: $isEstreia,
                mesesNoTop5: $mesesNoTop5,
                analise: $musica->analise(),
            );
        }

        $rankingArtistas = $this->rankingArtistas($usuario, $fonte, $periodo, self::LIMITE_TOP_ARTISTAS);
        $rankingArtistasAnterior = $this->rankingArtistas($usuario, $fonte, $periodoAnterior, self::LIMITE_COMPARACAO);

        /** @var array<string, int> $posicoesArtistasAnterior */
        $posicoesArtistasAnterior = [];
        foreach ($rankingArtistasAnterior as $indice => $item) {
            $posicoesArtistasAnterior[mb_strtolower($item->nomeArtista())] = $indice + 1;
        }

        $topArtistasCapsula = [];
        foreach ($rankingArtistas as $indice => $artista) {
            $posicaoAtual = $indice + 1;
            $chaveArtista = mb_strtolower($artista->nomeArtista());
            $posicaoAnterior = $posicoesArtistasAnterior[$chaveArtista] ?? null;

            $isEstreia = null === $posicaoAnterior;
            $movimento = null !== $posicaoAnterior ? ($posicaoAnterior - $posicaoAtual) : null;

            $topArtistasCapsula[] = new ItemRankingArtistaCapsulaDTO(
                posicao: $posicaoAtual,
                nomeArtista: $artista->nomeArtista(),
                codigoArtista: $artista->codigoArtista(),
                totalStreams: $artista->totalStreams(),
                totalMinutos: $artista->totalMinutos(),
                movimento: $movimento,
                isEstreia: $isEstreia,
                analise: $artista->analise(),
            );
        }

        $minutosPorDia = $this->analiseRepository->calcularMinutosPorDia($usuario, $periodo, $fonte);
        $celulasHorarios = $this->analiseRepository->calcularMapaHorarios($usuario, $periodoAnalise, $fonte);
        $momentoFavorito = $this->extrairMomentoFavorito($celulasHorarios);
        $turnos = $this->agruparTurnos($celulasHorarios);
        $diaRecorde = $this->analiseRepository->buscarDiaRecorde($usuario, $periodoAnalise, $fonte);
        $sequencias = $this->calcularSequenciasService->calcular(
            $this->analiseRepository->listarDiasOuvidos($usuario, $periodoAnalise, $fonte),
            PeriodoAnaliseSpotifyDTO::agoraCalendario(),
        );
        $artistasNovos = $this->analiseRepository->contarArtistasNovos($usuario, $periodoAnalise, $fonte);
        $musicasNovas = count($this->analiseRepository->listarMusicasNovas($usuario, $periodoAnalise, $fonte));
        $maiorRepeticaoDiaria = RepeticaoDiariaSpotifyDTO::deArray(
            $this->analiseRepository->buscarMaiorRepeticaoDiaria($usuario, $periodoAnalise, $fonte),
        );
        $percentualTopArtistas = $totaisMes['minutos'] > 0
            ? round(
                ($this->analiseRepository->calcularMinutosTopArtistas($usuario, $periodoAnalise, $fonte, self::LIMITE_TOP5_HISTORICO) / $totaisMes['minutos']) * 100,
                1,
            )
            : 0.0;
        $primeiraMusica = $this->analiseRepository->buscarPrimeiraMusica($usuario, $periodoAnalise, $fonte);

        $musicaMaisOuvida = $topMusicasCapsula[0] ?? null;
        $artistaMaisOuvido = $topArtistasCapsula[0] ?? null;
        $rotulo = sprintf('%s de %d', self::MESES_NOMES[$mes] ?? (string) $mes, $ano);

        return new CapsulaMensalSpotifyDTO(
            ano: $ano,
            mes: $mes,
            rotulo: $rotulo,
            emAndamento: $periodo->isMesCorrente(),
            calculadoEm: new DateTimeImmutable(),
            totalMinutos: $totaisMes['minutos'],
            totalStreams: $totaisMes['streams'],
            faixasDistintas: $totaisMes['musicas'],
            variacaoFaixasDistintasPercentual: $variacaoFaixasPercentual,
            musicaMaisOuvida: $musicaMaisOuvida,
            artistaMaisOuvido: $artistaMaisOuvido,
            topMusicas: $topMusicasCapsula,
            topArtistas: $topArtistasCapsula,
            minutosPorDia: $minutosPorDia,
            topAlbuns: $this->analiseRepository->listarRankingAlbuns($usuario, $periodoAnalise, $fonte, self::LIMITE_TOP_ALBUNS),
            variacaoMinutosPercentual: $variacaoMinutosPercentual,
            variacaoStreamsPercentual: $variacaoStreamsPercentual,
            artistasDistintos: $totaisMes['artistas'],
            diasOuvindo: $totaisMes['dias'],
            totalDiasNoMes: (int) $periodo->inicioUtc()->format('t'),
            porFonte: $totaisMes['porFonte'],
            diaRecorde: $diaRecorde,
            momentoFavorito: $momentoFavorito,
            turnos: $turnos,
            maiorSequencia: $sequencias->maior,
            inicioMaiorSequencia: $sequencias->inicioMaior,
            fimMaiorSequencia: $sequencias->fimMaior,
            artistasNovos: $artistasNovos,
            musicasNovas: $musicasNovas,
            maiorRepeticaoDiaria: $maiorRepeticaoDiaria,
            percentualTopArtistas: $percentualTopArtistas,
            primeiraMusica: $primeiraMusica,
        );
    }

    private function calcularVariacaoPercentual(int $atual, int $anterior): ?int
    {
        if ($anterior <= 0) {
            return null;
        }

        return (int) round((($atual - $anterior) / $anterior) * 100);
    }

    /**
     * @param list<array{diaSemana: int, hora: int, minutos: int, streams: int}> $celulas
     *
     * @return array{diaSemana: int, hora: int, minutos: int}|null
     */
    private function extrairMomentoFavorito(array $celulas): ?array
    {
        if ([] === $celulas) {
            return null;
        }

        $ordenadas = $celulas;
        usort($ordenadas, static fn (array $a, array $b): int => $b['minutos'] <=> $a['minutos']);
        $favorita = $ordenadas[0] ?? null;

        if (null === $favorita || $favorita['minutos'] <= 0) {
            return null;
        }

        return [
            'diaSemana' => $favorita['diaSemana'],
            'hora' => $favorita['hora'],
            'minutos' => $favorita['minutos'],
        ];
    }

    /**
     * @param list<array{diaSemana: int, hora: int, minutos: int, streams: int}> $celulas
     *
     * @return list<array{chave: string, rotulo: string, minutos: int, percentual: float}>
     */
    private function agruparTurnos(array $celulas): array
    {
        $acumulado = [
            'madrugada' => ['rotulo' => 'Madrugada (0h–5h)', 'minutos' => 0],
            'manha' => ['rotulo' => 'Manhã (6h–11h)', 'minutos' => 0],
            'tarde' => ['rotulo' => 'Tarde (12h–17h)', 'minutos' => 0],
            'noite' => ['rotulo' => 'Noite (18h–23h)', 'minutos' => 0],
        ];

        $totalMinutos = 0;
        foreach ($celulas as $celula) {
            $hora = $celula['hora'];
            $minutos = $celula['minutos'];
            $totalMinutos += $minutos;

            $chave = match (true) {
                $hora < 6 => 'madrugada',
                $hora < 12 => 'manha',
                $hora < 18 => 'tarde',
                default => 'noite',
            };

            $acumulado[$chave]['minutos'] += $minutos;
        }

        $resultado = [];
        foreach ($acumulado as $chave => $dados) {
            $resultado[] = [
                'chave' => $chave,
                'rotulo' => $dados['rotulo'],
                'minutos' => $dados['minutos'],
                'percentual' => $totalMinutos > 0 ? round(($dados['minutos'] / $totalMinutos) * 100, 1) : 0.0,
            ];
        }

        return $resultado;
    }

    /**
     * @param list<ItemRankingMusicaDTO> $topMusicas
     * @return array<string, int>
     */
    private function calcularMesesNoTop5(
        Usuario $usuario,
        FiltroFonteMusica $fonte,
        PeriodoMesSpotifyDTO $periodoAtual,
        array $topMusicas,
    ): array {
        /** @var array<string, int> $contagem */
        $contagem = [];

        foreach ($topMusicas as $m) {
            $contagem[$m->chaveIdentificacao()] = 1;
        }

        if ([] === $contagem) {
            return [];
        }

        $periodoCursor = $periodoAtual->mesAnterior();

        for ($passo = 1; $passo <= self::MESES_RETROATIVOS_TOP5; $passo++) {
            $rankingMes = $this->rankingMusicas($usuario, $fonte, $periodoCursor, self::LIMITE_TOP5_HISTORICO);

            /** @var array<string, true> $noTop5DesteMes */
            $noTop5DesteMes = [];
            foreach ($rankingMes as $item) {
                $noTop5DesteMes[$item->chaveIdentificacao()] = true;
            }

            $algumaPermaneceu = false;
            foreach ($topMusicas as $m) {
                $chave = $m->chaveIdentificacao();
                if (isset($noTop5DesteMes[$chave]) && $contagem[$chave] === $passo) {
                    $contagem[$chave]++;
                    $algumaPermaneceu = true;
                }
            }

            if (!$algumaPermaneceu) {
                break;
            }

            $periodoCursor = $periodoCursor->mesAnterior();
        }

        return $contagem;
    }

    /**
     * @return list<ItemRankingMusicaDTO>
     */
    private function rankingMusicas(Usuario $usuario, FiltroFonteMusica $fonte, PeriodoMesSpotifyDTO $periodo, int $limite): array
    {
        return array_map(
            static fn (MusicaAnaliseSpotifyDTO $musica): ItemRankingMusicaDTO => ItemRankingMusicaDTO::daAnalise($musica),
            $this->analiseRepository->listarRankingMusicas($usuario, PeriodoAnaliseSpotifyDTO::doMes($periodo->ano(), $periodo->mes()), $fonte, $limite),
        );
    }

    /**
     * @return list<ItemRankingArtistaDTO>
     */
    private function rankingArtistas(Usuario $usuario, FiltroFonteMusica $fonte, PeriodoMesSpotifyDTO $periodo, int $limite): array
    {
        return array_map(
            static fn (ArtistaAnaliseSpotifyDTO $artista): ItemRankingArtistaDTO => ItemRankingArtistaDTO::daAnalise($artista),
            $this->analiseRepository->listarRankingArtistas($usuario, PeriodoAnaliseSpotifyDTO::doMes($periodo->ano(), $periodo->mes()), $fonte, $limite),
        );
    }
}
