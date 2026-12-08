<?php

declare(strict_types=1);

namespace App\Domain\LetraPainel;

final readonly class OpcoesPreferenciaLetraPainel
{
    public const array PADRAO = [
        'pronunciaIngles' => 'lugar',
        'tipoPronuncia' => 'simples',
        'proximaLinha' => true,
        'pintarLinha' => true,
        'iconeEsquerda' => 'player',
        'larguraBarra' => 'normal',
        'mostrarIdioma' => true,
        'contagemIntro' => true,
        'antecipacaoMs' => 400,
        'esconderPausado' => false,
        'semLetra' => 'titulo',
        'player' => 'auto',
        'tooltip' => 'pronunciaETraducao',
    ];

    public const array ESCOLHAS = [
        'pronunciaIngles' => ['desligada', 'lugar', 'embaixo'],
        'tipoPronuncia' => ['simples', 'clara', 'falaNatural'],
        'iconeEsquerda' => ['player', 'equalizador', 'nenhum'],
        'larguraBarra' => ['compacta', 'normal', 'larga'],
        'semLetra' => ['titulo', 'nada'],
        'tooltip' => ['pronunciaETraducao', 'nada'],
    ];

    public const array FAIXAS = [
        'antecipacaoMs' => [0, 2000],
    ];

    public const array LOGICAS = ['proximaLinha', 'pintarLinha', 'mostrarIdioma', 'contagemIntro', 'esconderPausado'];

    public const array TEXTOS_LIVRES = ['player'];

    public const string PADRAO_TEXTO_LIVRE = '/^[a-zA-Z0-9._-]{1,60}$/';
}
