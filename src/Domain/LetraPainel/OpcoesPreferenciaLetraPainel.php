<?php

declare(strict_types=1);

namespace App\Domain\LetraPainel;

final readonly class OpcoesPreferenciaLetraPainel
{
    public const array PADRAO = [
        'largura' => 60,
        'textoLongo' => 'reticencias',
        'velocidadeLetreiro' => 4,
        'mostrar' => 'letra',
        'intervaloAlternar' => 3,
        'tooltip' => 'pronunciaETraducao',
        'modoPronuncia' => 'simples',
        'outrosIdiomas' => 'letra',
        'antecipacaoMs' => 400,
        'esconderPausado' => true,
        'semLetra' => 'titulo',
        'player' => 'auto',
        'tamanhoFonte' => 0,
    ];

    public const array ESCOLHAS = [
        'textoLongo' => ['reticencias', 'letreiro', 'duasLinhas'],
        'mostrar' => ['letra', 'pronuncia', 'traducao', 'letraEPronuncia', 'alternar'],
        'tooltip' => ['pronunciaETraducao', 'nada'],
        'modoPronuncia' => ['simples', 'clara', 'natural'],
        'outrosIdiomas' => ['letra', 'esconder', 'pronunciar'],
        'semLetra' => ['titulo', 'nada'],
    ];

    public const array FAIXAS = [
        'largura' => [20, 200],
        'velocidadeLetreiro' => [1, 10],
        'intervaloAlternar' => [1, 10],
        'antecipacaoMs' => [0, 2000],
        'tamanhoFonte' => [0, 32],
    ];

    public const array LOGICAS = ['esconderPausado'];

    public const array TEXTOS_LIVRES = ['player'];

    public const string PADRAO_TEXTO_LIVRE = '/^[a-zA-Z0-9._-]{1,60}$/';
}
