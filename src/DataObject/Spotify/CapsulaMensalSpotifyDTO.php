<?php

declare(strict_types=1);

namespace App\DataObject\Spotify;

use App\DataObject\Spotify\Analise\AlbumAnaliseSpotifyDTO;
use App\DataObject\Spotify\Analise\MusicaAnaliseSpotifyDTO;
use App\DataObject\Spotify\Analise\RepeticaoDiariaSpotifyDTO;
use DateTimeImmutable;

final readonly class CapsulaMensalSpotifyDTO
{
    /**
     * @param array<int, ItemRankingMusicaCapsulaDTO> $topMusicas
     * @param array<int, ItemRankingArtistaCapsulaDTO> $topArtistas
     * @param array<int, MinutosPorDiaDTO> $minutosPorDia
     * @param list<AlbumAnaliseSpotifyDTO> $topAlbuns
     * @param array<string, array{streams: int, minutos: int}> $porFonte
     * @param array{data: string, minutos: int}|null $diaRecorde
     * @param array{diaSemana: int, hora: int, minutos: int}|null $momentoFavorito
     * @param list<array{chave: string, rotulo: string, minutos: int, percentual: float}> $turnos
     */
    public function __construct(
        private int $ano,
        private int $mes,
        private string $rotulo,
        private bool $emAndamento,
        private DateTimeImmutable $calculadoEm,
        private int $totalMinutos,
        private int $totalStreams,
        private int $faixasDistintas,
        private ?int $variacaoFaixasDistintasPercentual,
        private ?ItemRankingMusicaCapsulaDTO $musicaMaisOuvida,
        private ?ItemRankingArtistaCapsulaDTO $artistaMaisOuvido,
        private array $topMusicas,
        private array $topArtistas,
        private array $minutosPorDia,
        private array $topAlbuns = [],
        private ?int $variacaoMinutosPercentual = null,
        private ?int $variacaoStreamsPercentual = null,
        private int $artistasDistintos = 0,
        private int $diasOuvindo = 0,
        private int $totalDiasNoMes = 30,
        private array $porFonte = [],
        private ?array $diaRecorde = null,
        private ?array $momentoFavorito = null,
        private array $turnos = [],
        private int $maiorSequencia = 0,
        private ?string $inicioMaiorSequencia = null,
        private ?string $fimMaiorSequencia = null,
        private int $artistasNovos = 0,
        private int $musicasNovas = 0,
        private ?RepeticaoDiariaSpotifyDTO $maiorRepeticaoDiaria = null,
        private float $percentualTopArtistas = 0.0,
        private ?MusicaAnaliseSpotifyDTO $primeiraMusica = null,
    ) {}

    public function ano(): int
    {
        return $this->ano;
    }

    public function mes(): int
    {
        return $this->mes;
    }

    public function rotulo(): string
    {
        return $this->rotulo;
    }

    public function isEmAndamento(): bool
    {
        return $this->emAndamento;
    }

    public function calculadoEm(): DateTimeImmutable
    {
        return $this->calculadoEm;
    }

    public function totalMinutos(): int
    {
        return $this->totalMinutos;
    }

    public function totalStreams(): int
    {
        return $this->totalStreams;
    }

    public function faixasDistintas(): int
    {
        return $this->faixasDistintas;
    }

    public function variacaoFaixasDistintasPercentual(): ?int
    {
        return $this->variacaoFaixasDistintasPercentual;
    }

    public function variacaoMinutosPercentual(): ?int
    {
        return $this->variacaoMinutosPercentual;
    }

    public function variacaoStreamsPercentual(): ?int
    {
        return $this->variacaoStreamsPercentual;
    }

    public function artistasDistintos(): int
    {
        return $this->artistasDistintos;
    }

    public function diasOuvindo(): int
    {
        return $this->diasOuvindo;
    }

    public function totalDiasNoMes(): int
    {
        return $this->totalDiasNoMes;
    }

    /**
     * @return array<string, array{streams: int, minutos: int}>
     */
    public function porFonte(): array
    {
        return $this->porFonte;
    }

    /**
     * @return array{data: string, minutos: int}|null
     */
    public function diaRecorde(): ?array
    {
        return $this->diaRecorde;
    }

    /**
     * @return array{diaSemana: int, hora: int, minutos: int}|null
     */
    public function momentoFavorito(): ?array
    {
        return $this->momentoFavorito;
    }

    /**
     * @return list<array{chave: string, rotulo: string, minutos: int, percentual: float}>
     */
    public function turnos(): array
    {
        return $this->turnos;
    }

    public function maiorSequencia(): int
    {
        return $this->maiorSequencia;
    }

    public function inicioMaiorSequencia(): ?string
    {
        return $this->inicioMaiorSequencia;
    }

    public function fimMaiorSequencia(): ?string
    {
        return $this->fimMaiorSequencia;
    }

    public function artistasNovos(): int
    {
        return $this->artistasNovos;
    }

    public function musicasNovas(): int
    {
        return $this->musicasNovas;
    }

    public function maiorRepeticaoDiaria(): ?RepeticaoDiariaSpotifyDTO
    {
        return $this->maiorRepeticaoDiaria;
    }

    public function percentualTopArtistas(): float
    {
        return $this->percentualTopArtistas;
    }

    public function primeiraMusica(): ?MusicaAnaliseSpotifyDTO
    {
        return $this->primeiraMusica;
    }

    public function musicaMaisOuvida(): ?ItemRankingMusicaCapsulaDTO
    {
        return $this->musicaMaisOuvida;
    }

    public function artistaMaisOuvido(): ?ItemRankingArtistaCapsulaDTO
    {
        return $this->artistaMaisOuvido;
    }

    /**
     * @return array<int, ItemRankingMusicaCapsulaDTO>
     */
    public function topMusicas(): array
    {
        return $this->topMusicas;
    }

    /**
     * @return array<int, ItemRankingArtistaCapsulaDTO>
     */
    public function topArtistas(): array
    {
        return $this->topArtistas;
    }

    /**
     * @return array<int, MinutosPorDiaDTO>
     */
    public function minutosPorDia(): array
    {
        return $this->minutosPorDia;
    }

    /**
     * @return list<AlbumAnaliseSpotifyDTO>
     */
    public function topAlbuns(): array
    {
        return $this->topAlbuns;
    }
}
