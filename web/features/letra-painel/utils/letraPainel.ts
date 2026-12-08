import type { ChavePreferenciaLetraPainel } from '../types'

export const ANCORA_LETRA_PAINEL = 'letra-painel'

export interface OpcaoPreferencia {
  chave: ChavePreferenciaLetraPainel
  rotulo: string
  opcoes: Array<{ valor: string | number | boolean; rotulo: string }>
}

export const OPCOES_PREFERENCIAS: OpcaoPreferencia[] = [
  {
    chave: 'mostrar',
    rotulo: 'O que mostrar na barra',
    opcoes: [
      { valor: 'letra', rotulo: 'Letra' },
      { valor: 'pronuncia', rotulo: 'Pronúncia' },
      { valor: 'traducao', rotulo: 'Tradução' },
      { valor: 'letraEPronuncia', rotulo: 'Letra e pronúncia' },
      { valor: 'alternar', rotulo: 'Alternar entre elas' },
    ],
  },
  {
    chave: 'modoPronuncia',
    rotulo: 'Tipo de pronúncia',
    opcoes: [
      { valor: 'simples', rotulo: 'Simples' },
      { valor: 'clara', rotulo: 'Clara' },
      { valor: 'natural', rotulo: 'Fala natural' },
    ],
  },
  {
    chave: 'outrosIdiomas',
    rotulo: 'Português e outros idiomas',
    opcoes: [
      { valor: 'letra', rotulo: 'Mostrar a letra' },
      { valor: 'esconder', rotulo: 'Esconder a música' },
      { valor: 'pronunciar', rotulo: 'Pronunciar mesmo assim' },
    ],
  },
  {
    chave: 'textoLongo',
    rotulo: 'Quando a linha não cabe',
    opcoes: [
      { valor: 'reticencias', rotulo: 'Cortar com …' },
      { valor: 'letreiro', rotulo: 'Letreiro correndo' },
      { valor: 'duasLinhas', rotulo: 'Duas linhas' },
    ],
  },
  {
    chave: 'largura',
    rotulo: 'Largura máxima (XFCE, Waybar, Polybar)',
    opcoes: [30, 40, 50, 60, 80, 100, 130, 160].map((valor) => ({
      valor,
      rotulo: `${valor} caracteres`,
    })),
  },
  {
    chave: 'tamanhoFonte',
    rotulo: 'Tamanho da letra (Cinnamon)',
    opcoes: [0, 8, 9, 10, 11, 12, 14, 16].map((valor) => ({
      valor,
      rotulo: valor === 0 ? 'O da barra' : `${valor} pt`,
    })),
  },
  {
    chave: 'velocidadeLetreiro',
    rotulo: 'Velocidade do letreiro',
    opcoes: [2, 4, 6, 8].map((valor) => ({ valor, rotulo: `${valor} letras por segundo` })),
  },
  {
    chave: 'intervaloAlternar',
    rotulo: 'Ao alternar, trocar a cada',
    opcoes: [2, 3, 4, 6].map((valor) => ({ valor, rotulo: `${valor} segundos` })),
  },
  {
    chave: 'antecipacaoMs',
    rotulo: 'Antecipar a linha',
    opcoes: [0, 200, 400, 600, 900, 1200].map((valor) => ({ valor, rotulo: `${valor} ms` })),
  },
  {
    chave: 'tooltip',
    rotulo: 'Ao passar o mouse',
    opcoes: [
      { valor: 'pronunciaETraducao', rotulo: 'Linha, pronúncia e tradução' },
      { valor: 'nada', rotulo: 'Só o nome da música' },
    ],
  },
  {
    chave: 'esconderPausado',
    rotulo: 'Com a música pausada',
    opcoes: [
      { valor: true, rotulo: 'Esconder o texto' },
      { valor: false, rotulo: 'Manter a linha' },
    ],
  },
  {
    chave: 'semLetra',
    rotulo: 'Música sem letra sincronizada',
    opcoes: [
      { valor: 'titulo', rotulo: 'Mostrar artista e música' },
      { valor: 'nada', rotulo: 'Não mostrar nada' },
    ],
  },
  {
    chave: 'player',
    rotulo: 'De qual player ler',
    opcoes: [
      { valor: 'auto', rotulo: 'Automático' },
      { valor: 'spotify', rotulo: 'Spotify' },
      { valor: 'navegador', rotulo: 'Navegador' },
    ],
  },
]

export function comandoDeInstalacao(origem: string): string {
  return `curl -fsSL ${origem}/build/letra-painel/instalar.sh | CIRQUEIRAX_URL=${origem} bash`
}

export const PASSOS_INSTALACAO = [
  {
    titulo: 'Gere o token',
    texto: 'Dê um nome para este computador em "Computadores conectados" e copie o token.',
  },
  {
    titulo: 'Rode o instalador',
    texto: 'Abra o terminal no Linux e cole o comando abaixo, sem sudo.',
  },
  {
    titulo: 'Cole o token uma vez',
    texto: 'Use Ctrl+Shift+V e Enter. Ele não aparece na tela, mas o instalador confirma na hora.',
  },
  {
    titulo: 'Toque uma música',
    texto: 'No Cinnamon o applet já aparece à esquerda do painel.',
  },
]

export const AMBIENTES_LINUX = [
  {
    nome: 'Cinnamon (Linux Mint)',
    passo:
      'Nada a fazer. Clique para o menu, role o mouse para ajustar a sincronia e use o botão do meio para pausar.',
  },
  {
    nome: 'XFCE',
    passo:
      'Instale xfce4-genmon-plugin, adicione o "Monitor genérico" ao painel e use o comando que o instalador mostrar.',
  },
  {
    nome: 'Waybar e Polybar',
    passo: 'Copie o módulo que o instalador mostrar para a configuração da barra.',
  },
  { nome: 'GNOME e KDE', passo: 'Ainda não têm item de barra pronto.' },
]
