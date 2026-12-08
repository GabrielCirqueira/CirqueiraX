import type { ChavePreferenciaLetraPainel, PreferenciasLetraPainel } from '../types'

export const ANCORA_LETRA_PAINEL = 'letra-painel'

export interface OpcaoPreferencia {
  chave: ChavePreferenciaLetraPainel
  rotulo: string
  opcoes: Array<{ valor: string | number | boolean; rotulo: string }>
}

export interface GrupoPreferencias {
  titulo: string
  preferencias: OpcaoPreferencia[]
}

export const GRUPOS_PREFERENCIAS: GrupoPreferencias[] = [
  {
    titulo: 'Letra e pronúncia',
    preferencias: [
      {
        chave: 'pronunciaIngles',
        rotulo: 'Pronúncia nas músicas em inglês',
        opcoes: [
          { valor: 'desligada', rotulo: 'Desligada' },
          { valor: 'lugar', rotulo: 'No lugar da letra' },
          { valor: 'embaixo', rotulo: 'Embaixo da letra' },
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
        chave: 'proximaLinha',
        rotulo: 'Mostrar a próxima linha',
        opcoes: [
          { valor: true, rotulo: 'Sim' },
          { valor: false, rotulo: 'Não' },
        ],
      },
      {
        chave: 'pintarLinha',
        rotulo: 'Pintar a linha enquanto é cantada',
        opcoes: [
          { valor: true, rotulo: 'Sim' },
          { valor: false, rotulo: 'Não' },
        ],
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
    titulo: 'Aparência',
    preferencias: [
      {
        chave: 'iconeEsquerda',
        rotulo: 'Ícone à esquerda',
        opcoes: [
          { valor: 'player', rotulo: 'Player' },
          { valor: 'equalizador', rotulo: 'Equalizador' },
          { valor: 'nenhum', rotulo: 'Nenhum' },
        ],
      },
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
        chave: 'mostrarIdioma',
        rotulo: 'Mostrar EN/PT na introdução',
        opcoes: [
          { valor: true, rotulo: 'Sim' },
          { valor: false, rotulo: 'Não' },
        ],
      },
      {
        chave: 'contagemIntro',
        rotulo: 'Contagem até a primeira linha',
        opcoes: [
          { valor: true, rotulo: 'Sim' },
          { valor: false, rotulo: 'Não' },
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
      {
        chave: 'esconderPausado',
        rotulo: 'Esconder quando pausado',
        opcoes: [
          { valor: true, rotulo: 'Sim' },
          { valor: false, rotulo: 'Não' },
        ],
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

export const LARGURAS_PREVIA = { compacta: '190px', normal: '250px', larga: '300px' } as const

interface ExemploPrevia {
  atual: string
  proxima: string
  pronuncia: Record<PreferenciasLetraPainel['tipoPronuncia'], [string, string]> | null
}

export const EXEMPLOS_PREVIA: Record<'en' | 'pt', ExemploPrevia> = {
  en: {
    atual: 'We were dancing till the morning light',
    proxima: 'Holding on to every word you said',
    pronuncia: {
      simples: ['ui uer dénsin tiu de mórnin laiti', 'roudin on tu évri uérdi iu sédi'],
      clara: ['uí uâr DÉN-sin TÍL dâ MÓR-nin LÁIT', 'RÔU-din ÓN tu É-vri UÂRD iu SÉD'],
      falaNatural: ['uí uâr DÉN-sin til-dâ MÓR-nin LÁIT', 'RÔU-di-nón tâ É-vri UÂRD iu SÉD'],
    },
  },
  pt: {
    atual: 'Volta pra casa que o café esfriou',
    proxima: 'E a saudade sentou no meu lugar',
    pronuncia: null,
  },
}

export function montarPrevia(preferencias: PreferenciasLetraPainel, idioma: 'en' | 'pt') {
  const exemplo = EXEMPLOS_PREVIA[idioma]
  const modo = preferencias.pronunciaIngles
  const pronuncia = exemplo.pronuncia?.[preferencias.tipoPronuncia]

  if (!pronuncia || modo === 'desligada') {
    return { principal: exemplo.atual, embaixo: null, proxima: exemplo.proxima }
  }

  if (modo === 'lugar') {
    return { principal: pronuncia[0], embaixo: null, proxima: pronuncia[1] }
  }

  return { principal: exemplo.atual, embaixo: pronuncia[0], proxima: exemplo.proxima }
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
