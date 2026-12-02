<?php

declare(strict_types=1);

namespace App\DataObject\Musica\Retrospectiva;

use App\DataObject\Spotify\Analise\ArtistaAnaliseSpotifyDTO;
use App\DataObject\Spotify\Analise\MusicaAnaliseSpotifyDTO;

final readonly class HistoriaRetrospectivaMusicaDTO
{
    /**
     * @param list<array{artista: ArtistaAnaliseSpotifyDTO, acumulado: list<int>}>                                            $corridaArtistas
     * @param list<array{mes: int, musica: ?MusicaAnaliseSpotifyDTO}>                                                         $musicaPorMes
     * @param array<string, int>                                                                                              $periodosDoDia
     * @param list<int>                                                                                                       $diasSemana
     * @param array{taxaPuladas: ?float, taxaAleatorio: ?float}                                                               $comportamento
     * @param array{total: int, duracaoMediaMinutos: int, maratonaMinutos: int, maratonaInicio: ?string, maratonaFaixas: int} $sessoes
     * @param list<array{artista: ArtistaAnaliseSpotifyDTO, primeira: string}>                                                $descobertas
     * @param array{faixasComStream: int, faixasUmaVez: int}                                                                  $repeticao
     * @param array{posicao: int, ouvintes: int}|null                                                                         $posicaoFa
     */
    public function __construct(
        public array $corridaArtistas,
        public array $musicaPorMes,
        public array $periodosDoDia,
        public array $diasSemana,
        public array $comportamento,
        public array $sessoes,
        public array $descobertas,
        public array $repeticao,
        public PerfilOuvinteDTO $perfil,
        public ?array $posicaoFa,
    ) {
    }

    /**
     * @return array<string, mixed>
     */
    public function paraArray(): array
    {
        return [
            'corridaArtistas' => array_map(static fn (array $linha): array => [
                'artista' => $linha['artista']->paraArray(),
                'acumulado' => $linha['acumulado'],
            ], $this->corridaArtistas),
            'musicaPorMes' => array_map(static fn (array $linha): array => [
                'mes' => $linha['mes'],
                'musica' => $linha['musica']?->paraArray(),
            ], $this->musicaPorMes),
            'periodosDoDia' => $this->periodosDoDia,
            'diasSemana' => $this->diasSemana,
            'comportamento' => $this->comportamento,
            'sessoes' => $this->sessoes,
            'descobertas' => array_map(static fn (array $linha): array => [
                'artista' => $linha['artista']->paraArray(),
                'primeira' => $linha['primeira'],
            ], $this->descobertas),
            'repeticao' => $this->repeticao,
            'perfil' => $this->perfil->paraArray(),
            'posicaoFa' => $this->posicaoFa,
        ];
    }
}
