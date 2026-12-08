<?php

declare(strict_types=1);

namespace App\Domain\LetraPainel;

use App\Domain\LetraPainel\OpcoesPreferenciaLetraPainel as Opcoes;

final readonly class ConversorPreferenciasLetraPainel
{
    private const array PRONUNCIA_POR_MOSTRAR = [
        'letra' => 'desligada',
        'pronuncia' => 'lugar',
        'letraEPronuncia' => 'embaixo',
        'traducao' => 'lugar',
        'alternar' => 'lugar',
    ];

    private const array TIPO_POR_MODO = [
        'simples' => 'simples',
        'clara' => 'clara',
        'natural' => 'falaNatural',
    ];

    private const int LIMITE_COMPACTA = 45;
    private const int LIMITE_NORMAL = 70;

    /**
     * @param array<string, bool|int|string> $salvas
     *
     * @return array<string, bool|int|string>
     */
    public function converter(array $salvas): array
    {
        $convertidas = [];
        if (isset($salvas['mostrar'])) {
            $convertidas['pronunciaIngles'] = self::PRONUNCIA_POR_MOSTRAR[$salvas['mostrar']] ?? Opcoes::PADRAO['pronunciaIngles'];
        }
        if (isset($salvas['modoPronuncia'])) {
            $convertidas['tipoPronuncia'] = self::TIPO_POR_MODO[$salvas['modoPronuncia']] ?? Opcoes::PADRAO['tipoPronuncia'];
        }
        if (isset($salvas['largura'])) {
            $convertidas['larguraBarra'] = $this->largura((int) $salvas['largura']);
        }

        return array_intersect_key([...$convertidas, ...$salvas], Opcoes::PADRAO);
    }

    private function largura(int $caracteres): string
    {
        return match (true) {
            $caracteres < self::LIMITE_COMPACTA => 'compacta',
            $caracteres < self::LIMITE_NORMAL => 'normal',
            default => 'larga',
        };
    }
}
