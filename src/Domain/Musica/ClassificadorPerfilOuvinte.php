<?php

declare(strict_types=1);

namespace App\Domain\Musica;

use App\DataObject\Musica\Retrospectiva\MetricasPerfilOuvinteDTO;
use App\DataObject\Musica\Retrospectiva\PerfilOuvinteDTO;
use App\Enum\PerfilOuvinteMusica;

final class ClassificadorPerfilOuvinte
{
    private const float REFERENCIA_FIEL = 60.0;
    private const float REFERENCIA_EXPLORADOR = 45.0;
    private const float REFERENCIA_REPETIDOR = 80.0;
    private const float REFERENCIA_CORUJA = 25.0;
    private const float REFERENCIA_MARATONISTA_MINUTOS = 90.0;
    private const float REFERENCIA_GARIMPEIRO = 40.0;
    private const int NOTA_MAXIMA = 100;
    private const int NOTA_MINIMA_PERFIL = 60;

    /**
     * Dá uma nota de 0 a 100 para cada traço e escolhe o mais forte; sem traço forte, o perfil é eclético.
     */
    public static function classificar(MetricasPerfilOuvinteDTO $metricas): PerfilOuvinteDTO
    {
        $tracos = [
            PerfilOuvinteMusica::Fiel->value => self::nota($metricas->percentualTopArtistas, self::REFERENCIA_FIEL),
            PerfilOuvinteMusica::Explorador->value => self::nota($metricas->percentualArtistasNovos, self::REFERENCIA_EXPLORADOR),
            PerfilOuvinteMusica::Repetidor->value => self::nota($metricas->percentualFaixasRepetidas, self::REFERENCIA_REPETIDOR),
            PerfilOuvinteMusica::Coruja->value => self::nota($metricas->percentualMadrugada, self::REFERENCIA_CORUJA),
            PerfilOuvinteMusica::Maratonista->value => self::nota($metricas->duracaoMediaSessaoMinutos, self::REFERENCIA_MARATONISTA_MINUTOS),
            PerfilOuvinteMusica::Garimpeiro->value => self::nota($metricas->percentualPuladas ?? 0.0, self::REFERENCIA_GARIMPEIRO),
        ];

        return new PerfilOuvinteDTO(self::escolherPerfil($tracos), $tracos);
    }

    /**
     * @param array<string, int> $tracos
     */
    private static function escolherPerfil(array $tracos): PerfilOuvinteMusica
    {
        arsort($tracos);
        $codigo = (string) array_key_first($tracos);

        if ($tracos[$codigo] < self::NOTA_MINIMA_PERFIL) {
            return PerfilOuvinteMusica::Ecletico;
        }

        return PerfilOuvinteMusica::from($codigo);
    }

    private static function nota(float $valor, float $referencia): int
    {
        return (int) round(min(self::NOTA_MAXIMA, max(0, ($valor / $referencia) * self::NOTA_MAXIMA)));
    }
}
