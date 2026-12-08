<?php

declare(strict_types=1);

namespace App\Domain\LetraPainel;

final readonly class OpcoesPreferenciaLetraPainel
{
    public const array PADRAO = [
        'pronunciaIngles' => 'lugar',
        'tipoPronuncia' => 'simples',
        'outrosIdiomas' => 'letra',
        'intervaloAlternar' => 3,
        'proximaLinha' => true,
        'pintarLinha' => true,
        'mostrarCapa' => true,
        'mostrarIcone' => false,
        'mostrarEqualizador' => false,
        'progressoLinha' => false,
        'progressoMusica' => false,
        'fundo' => false,
        'mostrarNome' => false,
        'mostrarTempo' => false,
        'controlesNaBarra' => false,
        'negrito' => true,
        'mostrarIdioma' => true,
        'contagemIntro' => true,
        'corDestaque' => 'verde',
        'alinhamento' => 'esquerda',
        'animacao' => 'suave',
        'textoLongo' => 'reticencias',
        'velocidadeLetreiro' => 4,
        'larguraBarra' => 'normal',
        'larguraPx' => 0,
        'tamanhoFonte' => 0,
        'tamanhoProxima' => 0,
        'antecipacaoMs' => 400,
        'esconderPausado' => false,
        'semLetra' => 'titulo',
        'player' => 'auto',
        'tooltip' => 'pronunciaETraducao',
    ];

    public const array ESCOLHAS = [
        'pronunciaIngles' => ['desligada', 'lugar', 'embaixo', 'traducao', 'traducaoEmbaixo', 'alternar'],
        'tipoPronuncia' => ['simples', 'clara', 'falaNatural'],
        'outrosIdiomas' => ['letra', 'esconder', 'pronunciar'],
        'corDestaque' => ['verde', 'azul', 'roxo', 'rosa', 'amarelo', 'branco'],
        'alinhamento' => ['esquerda', 'centro', 'direita'],
        'animacao' => ['suave', 'deslizar', 'nenhuma'],
        'textoLongo' => ['reticencias', 'letreiro', 'duasLinhas'],
        'larguraBarra' => ['compacta', 'normal', 'larga'],
        'semLetra' => ['titulo', 'nada'],
        'tooltip' => ['pronunciaETraducao', 'nada'],
    ];

    public const array FAIXAS = [
        'intervaloAlternar' => [1, 10],
        'velocidadeLetreiro' => [1, 10],
        'larguraPx' => [0, 900],
        'tamanhoFonte' => [0, 32],
        'tamanhoProxima' => [0, 32],
        'antecipacaoMs' => [0, 2000],
    ];

    public const array LOGICAS = [
        'proximaLinha',
        'pintarLinha',
        'mostrarCapa',
        'mostrarIcone',
        'mostrarEqualizador',
        'progressoLinha',
        'progressoMusica',
        'fundo',
        'mostrarNome',
        'mostrarTempo',
        'controlesNaBarra',
        'negrito',
        'mostrarIdioma',
        'contagemIntro',
        'esconderPausado',
    ];

    public const array TEXTOS_LIVRES = ['player'];

    public const string PADRAO_TEXTO_LIVRE = '/^[a-zA-Z0-9._-]{1,60}$/';
}
