<?php

declare(strict_types=1);

namespace App\Domain\MediaItem;

/**
 * Lê a data de captura que câmeras, celulares e consoles colocam no nome do arquivo:
 * "Grand Theft Auto VI_20261127230003", "IMG_20261127_230003", "Screenshot_2026-11-27-23-00-03",
 * "Captura de tela 2026-11-27 230003", "VID-20261127-WA0001" (só a data). Horário local de Brasília.
 */
final class DataNoNomeArquivo
{
    private const string PADRAO_DATA_HORA = '/(?<!\d)(20\d{2})[-_.]?(\d{2})[-_.]?(\d{2})[ _T.-]{0,3}(?:at )?(\d{2})[-_.:h]?(\d{2})[-_.:m]?(\d{2})(?!\d{3})/i';
    private const string PADRAO_SO_DATA = '/(?<!\d)(20\d{2})[-_.]?(\d{2})[-_.]?(\d{2})(?!\d)/';
    private const int ANO_MINIMO = 2000;

    /**
     * @return array{data: string, horario: ?string}|null
     */
    public static function extrair(string $nomeArquivo): ?array
    {
        $nome = pathinfo($nomeArquivo, PATHINFO_FILENAME);

        if (1 === preg_match(self::PADRAO_DATA_HORA, $nome, $m) && self::dataValida((int) $m[1], (int) $m[2], (int) $m[3])
            && (int) $m[4] < 24 && (int) $m[5] < 60 && (int) $m[6] < 60) {
            return ['data' => sprintf('%s-%s-%s', $m[1], $m[2], $m[3]), 'horario' => sprintf('%s:%s:%s', $m[4], $m[5], $m[6])];
        }

        if (1 === preg_match(self::PADRAO_SO_DATA, $nome, $m) && self::dataValida((int) $m[1], (int) $m[2], (int) $m[3])) {
            return ['data' => sprintf('%s-%s-%s', $m[1], $m[2], $m[3]), 'horario' => null];
        }

        return null;
    }

    private static function dataValida(int $ano, int $mes, int $dia): bool
    {
        $anoMaximo = (int) date('Y') + 1;

        return $ano >= self::ANO_MINIMO && $ano <= $anoMaximo && checkdate($mes, $dia, $ano);
    }
}
