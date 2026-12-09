import type { ChavePreferenciaLetraPainel, PreferenciasLetraPainel } from '../types'

export const ANCORA_LETRA_PAINEL = 'letra-painel'

export interface OpcaoPreferencia {
  chave: ChavePreferenciaLetraPainel
  rotulo: string
  opcoes: Array<{ valor: string | number | boolean; rotulo: string }>
}

export interface PreferenciaAlternavel {
  chave: ChavePreferenciaLetraPainel
  rotulo: string
}

export interface GrupoPreferencias {
  titulo: string
  alternaveis?: PreferenciaAlternavel[]
  preferencias: OpcaoPreferencia[]
}

const LADOS_DA_BARRA = [
  { valor: 'esquerda', rotulo: 'Esquerda' },
  { valor: 'direita', rotulo: 'Direita' },
]

const POSICOES_DAS_PECAS: Array<[ChavePreferenciaLetraPainel, string]> = [
  ['posicaoControles', 'Botões anterior, pausar e próxima'],
  ['posicaoPausa', 'Botão de pausa'],
  ['posicaoCapa', 'Capa da música'],
  ['posicaoIcone', 'Ícone do player'],
  ['posicaoEqualizador', 'Equalizador'],
  ['posicaoTempo', 'Tempo'],
]

const ACOES_DO_MOUSE = [
  { valor: 'pausar', rotulo: 'Pausar ou continuar' },
  { valor: 'proxima', rotulo: 'Próxima música' },
  { valor: 'anterior', rotulo: 'Música anterior' },
  { valor: 'nada', rotulo: 'Nada' },
]

function opcoesDeTamanho() {
  return [
    { valor: 0, rotulo: 'Automático' },
    ...Array.from({ length: 14 }, (_, indice) => ({
      valor: indice + 7,
      rotulo: `${indice + 7} px`,
    })),
  ]
}

function opcoesDeLargura() {
  return [
    { valor: 0, rotulo: 'Usar a largura acima' },
    ...Array.from({ length: 38 }, (_, indice) => ({
      valor: 160 + indice * 20,
      rotulo: `${160 + indice * 20} px`,
    })),
  ]
}

export const GRUPOS_PREFERENCIAS: GrupoPreferencias[] = [
  {
    titulo: 'O que mostrar na barra',
    alternaveis: [
      { chave: 'mostrarCapa', rotulo: 'Capa da música' },
      { chave: 'mostrarIcone', rotulo: 'Ícone do player' },
      { chave: 'mostrarEqualizador', rotulo: 'Equalizador' },
      { chave: 'proximaLinha', rotulo: 'Próxima linha' },
      { chave: 'traducaoAbaixo', rotulo: 'Tradução embaixo da letra' },
      { chave: 'pintarLinha', rotulo: 'Karaokê' },
      { chave: 'progressoLinha', rotulo: 'Barra da linha' },
      { chave: 'progressoMusica', rotulo: 'Barra da música' },
      { chave: 'mostrarNome', rotulo: 'Nome da música' },
      { chave: 'mostrarTempo', rotulo: 'Tempo' },
      { chave: 'controlesNaBarra', rotulo: 'Botões na barra' },
      { chave: 'botaoPausa', rotulo: 'Botão de pausa' },
      { chave: 'fundo', rotulo: 'Fundo' },
      { chave: 'negrito', rotulo: 'Negrito' },
      { chave: 'mostrarIdioma', rotulo: 'EN/PT na introdução' },
      { chave: 'contagemIntro', rotulo: 'Contagem na introdução' },
      { chave: 'esconderPausado', rotulo: 'Sumir na pausa' },
    ],
    preferencias: [],
  },
  {
    titulo: 'Letra e pronúncia',
    preferencias: [
      {
        chave: 'pronunciaIngles',
        rotulo: 'Texto da linha',
        opcoes: [
          { valor: 'desligada', rotulo: 'Só a letra' },
          { valor: 'lugar', rotulo: 'Pronúncia no lugar da letra' },
          { valor: 'embaixo', rotulo: 'Letra e pronúncia embaixo' },
          { valor: 'traducao', rotulo: 'Tradução no lugar da letra' },
          { valor: 'traducaoEmbaixo', rotulo: 'Letra e tradução embaixo' },
          { valor: 'alternar', rotulo: 'Alternar entre elas' },
        ],
      },
      {
        chave: 'tipoPronuncia',
        rotulo: 'Tipo de pronúncia',
        opcoes: [
          { valor: 'simples', rotulo: 'Simples' },
          { valor: 'clara', rotulo: 'Clara' },
          { valor: 'falaNatural', rotulo: 'Fala natural' },
        ],
      },
      {
        chave: 'outrosIdiomas',
        rotulo: 'Músicas que não são em inglês',
        opcoes: [
          { valor: 'letra', rotulo: 'Mostrar a letra' },
          { valor: 'esconder', rotulo: 'Esconder' },
          { valor: 'pronunciar', rotulo: 'Pronunciar' },
        ],
      },
      {
        chave: 'intervaloAlternar',
        rotulo: 'Ao alternar, trocar a cada',
        opcoes: [2, 3, 4, 6, 8].map((valor) => ({ valor, rotulo: `${valor} segundos` })),
      },
      {
        chave: 'semLetra',
        rotulo: 'Música sem letra sincronizada',
        opcoes: [
          { valor: 'titulo', rotulo: 'Música e artista' },
          { valor: 'nada', rotulo: 'Nada' },
        ],
      },
    ],
  },
  {
    titulo: 'Tamanho',
    preferencias: [
      {
        chave: 'larguraBarra',
        rotulo: 'Largura na barra',
        opcoes: [
          { valor: 'compacta', rotulo: 'Compacta' },
          { valor: 'normal', rotulo: 'Normal' },
          { valor: 'larga', rotulo: 'Larga' },
        ],
      },
      {
        chave: 'larguraPx',
        rotulo: 'Largura exata',
        opcoes: opcoesDeLargura(),
      },
      {
        chave: 'tamanhoFonte',
        rotulo: 'Tamanho da letra',
        opcoes: opcoesDeTamanho(),
      },
      {
        chave: 'tamanhoProxima',
        rotulo: 'Tamanho da próxima linha',
        opcoes: opcoesDeTamanho(),
      },
      {
        chave: 'tamanhoEmbaixo',
        rotulo: 'Tamanho da linha de baixo (tradução ou pronúncia)',
        opcoes: opcoesDeTamanho(),
      },
      {
        chave: 'textoLongo',
        rotulo: 'Quando a linha não cabe',
        opcoes: [
          { valor: 'reticencias', rotulo: 'Cortar com …' },
          { valor: 'letreiro', rotulo: 'Letreiro' },
          { valor: 'duasLinhas', rotulo: 'Duas linhas' },
        ],
      },
      {
        chave: 'velocidadeLetreiro',
        rotulo: 'Velocidade do letreiro',
        opcoes: [2, 4, 6, 8].map((valor) => ({ valor, rotulo: `${valor} letras por segundo` })),
      },
    ],
  },
  {
    titulo: 'Estilo',
    preferencias: [
      {
        chave: 'corDestaque',
        rotulo: 'Cor do destaque',
        opcoes: [
          { valor: 'verde', rotulo: 'Verde' },
          { valor: 'azul', rotulo: 'Azul' },
          { valor: 'roxo', rotulo: 'Roxo' },
          { valor: 'rosa', rotulo: 'Rosa' },
          { valor: 'amarelo', rotulo: 'Amarelo' },
          { valor: 'branco', rotulo: 'Branco' },
        ],
      },
      {
        chave: 'corEmbaixo',
        rotulo: 'Cor da linha de baixo',
        opcoes: [
          { valor: 'destaque', rotulo: 'Igual ao destaque' },
          { valor: 'branco', rotulo: 'Branco' },
          { valor: 'cinza', rotulo: 'Cinza' },
          { valor: 'verde', rotulo: 'Verde' },
          { valor: 'azul', rotulo: 'Azul' },
          { valor: 'roxo', rotulo: 'Roxo' },
          { valor: 'rosa', rotulo: 'Rosa' },
          { valor: 'amarelo', rotulo: 'Amarelo' },
        ],
      },
      {
        chave: 'alinhamento',
        rotulo: 'Alinhamento',
        opcoes: [
          { valor: 'esquerda', rotulo: 'Esquerda' },
          { valor: 'centro', rotulo: 'Centro' },
          { valor: 'direita', rotulo: 'Direita' },
        ],
      },
      {
        chave: 'animacao',
        rotulo: 'Troca de linha',
        opcoes: [
          { valor: 'suave', rotulo: 'Suave' },
          { valor: 'deslizar', rotulo: 'Deslizar' },
          { valor: 'nenhuma', rotulo: 'Nenhuma' },
        ],
      },
      {
        chave: 'arredondamento',
        rotulo: 'Cantos do fundo',
        opcoes: [
          { valor: 'quadrado', rotulo: 'Quadrado' },
          { valor: 'suave', rotulo: 'Suave' },
          { valor: 'pilula', rotulo: 'Pílula' },
        ],
      },
      {
        chave: 'tooltip',
        rotulo: 'Ao passar o mouse',
        opcoes: [
          { valor: 'pronunciaETraducao', rotulo: 'Linha completa' },
          { valor: 'nada', rotulo: 'Só a música' },
        ],
      },
    ],
  },
  {
    titulo: 'Onde fica cada peça na barra',
    preferencias: POSICOES_DAS_PECAS.map(([chave, rotulo]) => ({
      chave,
      rotulo,
      opcoes: LADOS_DA_BARRA,
    })),
  },
  {
    titulo: 'Mouse',
    preferencias: [
      {
        chave: 'acaoCtrlClique',
        rotulo: 'Ctrl + clique no applet',
        opcoes: ACOES_DO_MOUSE,
      },
      {
        chave: 'acaoCliqueMeio',
        rotulo: 'Clique do meio no applet',
        opcoes: ACOES_DO_MOUSE,
      },
    ],
  },
  {
    titulo: 'Fila de reprodução',
    alternaveis: [{ chave: 'capasNaFila', rotulo: 'Capas na fila' }],
    preferencias: [
      {
        chave: 'itensDaFila',
        rotulo: 'Músicas mostradas na fila',
        opcoes: [5, 10, 15, 20].map((valor) => ({ valor, rotulo: `${valor} músicas` })),
      },
    ],
  },
  {
    titulo: 'Sincronia e player',
    preferencias: [
      {
        chave: 'antecipacaoMs',
        rotulo: 'Antecipar a linha',
        opcoes: [0, 200, 400, 600, 900, 1200].map((valor) => ({ valor, rotulo: `${valor} ms` })),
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
    ],
  },
]

export const LARGURAS_PREVIA = { compacta: 240, normal: 360, larga: 480 } as const

export const CORES_PREVIA = {
  verde: 'cirqueira.musica.verde',
  azul: 'blue.300',
  roxo: 'purple.300',
  rosa: 'pink.300',
  amarelo: 'yellow.300',
  branco: 'cirqueira.grey.50',
} as const

export const RAIOS_PREVIA = { quadrado: '2px', suave: '8px', pilula: 'full' } as const

export const CORES_EMBAIXO_PREVIA = {
  branco: 'cirqueira.grey.50',
  cinza: 'cirqueira.grey.400',
  verde: CORES_PREVIA.verde,
  azul: CORES_PREVIA.azul,
  roxo: CORES_PREVIA.roxo,
  rosa: CORES_PREVIA.rosa,
  amarelo: CORES_PREVIA.amarelo,
} as const

export function corDaLinhaDeBaixoPrevia(preferencias: PreferenciasLetraPainel): string {
  const escolhida = preferencias.corEmbaixo
  return escolhida === 'destaque'
    ? CORES_PREVIA[preferencias.corDestaque]
    : CORES_EMBAIXO_PREVIA[escolhida]
}

export const ALINHAMENTOS_PREVIA = { esquerda: 'start', centro: 'center', direita: 'end' } as const

interface ExemploPrevia {
  atual: string
  proxima: string
  traducao: string | null
  pronuncia: Record<PreferenciasLetraPainel['tipoPronuncia'], [string, string]> | null
}

export const EXEMPLOS_PREVIA: Record<'en' | 'pt', ExemploPrevia> = {
  en: {
    atual: 'We were dancing till the morning light',
    proxima: 'Holding on to every word you said',
    traducao: 'Dançamos até a luz da manhã',
    pronuncia: {
      simples: ['ui uer dénsin tiu de mórnin laiti', 'roudin on tu évri uérdi iu sédi'],
      clara: ['uí uâr DÉN-sin TÍL dâ MÓR-nin LÁIT', 'RÔU-din ÓN tu É-vri UÂRD iu SÉD'],
      falaNatural: ['uí uâr DÉN-sin til-dâ MÓR-nin LÁIT', 'RÔU-di-nón tâ É-vri UÂRD iu SÉD'],
    },
  },
  pt: {
    atual: 'Volta pra casa que o café esfriou',
    proxima: 'E a saudade sentou no meu lugar',
    traducao: null,
    pronuncia: null,
  },
}

export function montarPrevia(preferencias: PreferenciasLetraPainel, idioma: 'en' | 'pt') {
  const exemplo = EXEMPLOS_PREVIA[idioma]
  const modo = preferencias.pronunciaIngles
  const pronuncia = exemplo.pronuncia?.[preferencias.tipoPronuncia]
  const traducao = exemplo.traducao
  const letra = { principal: exemplo.atual, embaixo: null, proxima: exemplo.proxima }
  const modosComOriginal = ['desligada', 'lugar', 'embaixo']

  if (preferencias.traducaoAbaixo && traducao && modosComOriginal.includes(modo)) {
    return {
      principal: modo === 'lugar' && pronuncia ? pronuncia[0] : exemplo.atual,
      embaixo: traducao,
      proxima: exemplo.proxima,
    }
  }

  if (pronuncia && modo === 'lugar') {
    return { principal: pronuncia[0], embaixo: null, proxima: pronuncia[1] }
  }

  if (pronuncia && modo === 'embaixo') {
    return { ...letra, embaixo: pronuncia[0] }
  }

  if (traducao && modo === 'traducao') {
    return { principal: traducao, embaixo: null, proxima: exemplo.proxima }
  }

  if (traducao && modo === 'traducaoEmbaixo') {
    return { ...letra, embaixo: traducao }
  }

  return letra
}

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
      'Nada a fazer. Clique para o menu, Ctrl + clique para pausar (muda nas opções), Ctrl + rodinha para o volume e rodinha para a sincronia.',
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
