import type {
  AjustesVideo,
  AlinhamentoTextoVideo,
  CarimboDataVideo,
  EnquadramentoVideo,
  PosicaoCarimboVideo,
  PosicaoTextoVideo,
  PresetCorVideo,
  ProporcaoVideo,
  QualidadeSaidaVideo,
  ResolucaoSaidaVideo,
  VelocidadeVideo,
} from '../types'

export const AJUSTES_PADRAO_VIDEO: AjustesVideo = {
  brilho: 0,
  contraste: 0,
  saturacao: 0,
  exposicao: 0,
  matiz: 0,
  nitidez: 0,
  desfoque: 0,
  vinheta: 0,
  temperatura: 0,
  tonalidade: 0,
  desbotar: 0,
  granulacao: 0,
  linhasTv: 0,
  estabilizar: false,
  pretoEBranco: false,
  sepia: false,
  proporcao: 'original',
  enquadramento: 'preencher',
  posicaoCorteX: 0,
  posicaoCorteY: 0,
  rotacao: 0,
  zoom: 100,
  espelharHorizontal: false,
  espelharVertical: false,
  volume: 100,
  mudo: false,
  velocidade: 1,
  fadeInSegundos: 0,
  fadeOutSegundos: 0,
  normalizarVolume: false,
  reduzirRuido: false,
  realcarVoz: false,
  textoSobreposicao: '',
  posicaoTexto: 'rodape',
  tamanhoTexto: 36,
  corTexto: '#FFFFFF',
  fundoTexto: true,
  contornoTexto: false,
  carimboData: 'nenhum',
  posicaoCarimbo: 'inf_dir',
  inverterCores: false,
  molduraEspessura: 0,
  molduraCor: '#FFFFFF',
  opacidadeTexto: 100,
  alinhamentoTexto: 'centro',
  graves: 0,
  agudos: 0,
  resolucaoSaida: 'original',
  qualidadeSaida: 'equilibrada',
}

export const VELOCIDADES_VIDEO: VelocidadeVideo[] = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4]

export const OPCOES_PROPORCAO_VIDEO: Array<{
  valor: ProporcaoVideo
  rotulo: string
  detalhe: string
  aspectoCss: string | null
}> = [
  { valor: 'original', rotulo: 'Original', detalhe: 'Sem recorte', aspectoCss: null },
  { valor: '16:9', rotulo: '16:9', detalhe: 'Horizontal / TV', aspectoCss: '16 / 9' },
  { valor: '9:16', rotulo: '9:16', detalhe: 'Reels / Status', aspectoCss: '9 / 16' },
  { valor: '1:1', rotulo: '1:1', detalhe: 'Quadrado', aspectoCss: '1 / 1' },
  { valor: '4:5', rotulo: '4:5', detalhe: 'Feed vertical', aspectoCss: '4 / 5' },
]

export const OPCOES_POSICAO_TEXTO_VIDEO: Array<{
  valor: PosicaoTextoVideo
  rotulo: string
}> = [
  { valor: 'topo', rotulo: 'Topo' },
  { valor: 'centro', rotulo: 'Centro' },
  { valor: 'rodape', rotulo: 'Rodapé' },
]

export const CORES_TEXTO_VIDEO: Array<{ hex: string; rotulo: string }> = [
  { hex: '#FFFFFF', rotulo: 'Branco' },
  { hex: '#FACC15', rotulo: 'Amarelo' },
  { hex: '#111111', rotulo: 'Preto' },
  { hex: '#EF4444', rotulo: 'Vermelho' },
  { hex: '#22C55E', rotulo: 'Verde' },
  { hex: '#38BDF8', rotulo: 'Azul' },
]

export const OPCOES_RESOLUCAO_SAIDA_VIDEO: Array<{
  valor: ResolucaoSaidaVideo
  rotulo: string
  detalhe: string
}> = [
  { valor: 'original', rotulo: 'Original', detalhe: 'Mantém original' },
  { valor: '1080p', rotulo: '1080p', detalhe: 'Full HD' },
  { valor: '720p', rotulo: '720p', detalhe: 'HD leve' },
  { valor: '480p', rotulo: '480p', detalhe: 'Bem compacto' },
]

export const OPCOES_QUALIDADE_SAIDA_VIDEO: Array<{
  valor: QualidadeSaidaVideo
  rotulo: string
  detalhe: string
}> = [
  { valor: 'alta', rotulo: 'Alta', detalhe: 'Máxima nitidez' },
  { valor: 'equilibrada', rotulo: 'Equilibrada', detalhe: 'Padrão ideal' },
  { valor: 'leve', rotulo: 'Leve', detalhe: 'Ideal p/ WhatsApp' },
]

export const OPCOES_ALINHAMENTO_TEXTO_VIDEO: Array<{
  valor: AlinhamentoTextoVideo
  rotulo: string
}> = [
  { valor: 'esquerda', rotulo: 'Esquerda' },
  { valor: 'centro', rotulo: 'Centro' },
  { valor: 'direita', rotulo: 'Direita' },
]

export const CORES_MOLDURA_VIDEO: Array<{ hex: string; rotulo: string }> = [
  { hex: '#FFFFFF', rotulo: 'Branco' },
  { hex: '#111111', rotulo: 'Preto' },
  { hex: '#F5E6C8', rotulo: 'Creme' },
  { hex: '#FACC15', rotulo: 'Amarelo' },
  { hex: '#EC4899', rotulo: 'Rosa' },
  { hex: '#38BDF8', rotulo: 'Azul' },
]

export const MOLDURA_ESPESSURA_MAXIMA = 20
export const GANHO_EQUALIZADOR_MAXIMO_DB = 12
export const OPACIDADE_TEXTO_MINIMA = 10

const NEUTRO_EFEITOS_COR: Partial<AjustesVideo> = {
  temperatura: 0,
  tonalidade: 0,
  desbotar: 0,
  granulacao: 0,
  linhasTv: 0,
  inverterCores: false,
}

const PRESETS_COR_BASE: PresetCorVideo[] = [
  {
    id: 'original',
    rotulo: 'Original',
    ajustes: {
      brilho: 0,
      contraste: 0,
      saturacao: 0,
      exposicao: 0,
      matiz: 0,
      nitidez: 0,
      desfoque: 0,
      vinheta: 0,
      pretoEBranco: false,
      sepia: false,
    },
  },
  {
    id: 'vivido',
    rotulo: 'Vívido',
    ajustes: {
      brilho: 8,
      contraste: 18,
      saturacao: 32,
      exposicao: 6,
      matiz: 0,
      nitidez: 25,
      desfoque: 0,
      vinheta: 0,
      pretoEBranco: false,
      sepia: false,
    },
  },
  {
    id: 'cinema',
    rotulo: 'Cinema',
    ajustes: {
      brilho: -6,
      contraste: 24,
      saturacao: -12,
      exposicao: -4,
      matiz: -8,
      nitidez: 20,
      desfoque: 0,
      vinheta: 30,
      pretoEBranco: false,
      sepia: false,
    },
  },
  {
    id: 'quente',
    rotulo: 'Quente',
    ajustes: {
      brilho: 6,
      contraste: 10,
      saturacao: 18,
      exposicao: 5,
      matiz: 14,
      nitidez: 10,
      desfoque: 0,
      vinheta: 12,
      pretoEBranco: false,
      sepia: false,
    },
  },
  {
    id: 'frio',
    rotulo: 'Frio',
    ajustes: {
      brilho: 0,
      contraste: 12,
      saturacao: 8,
      exposicao: 4,
      matiz: -18,
      nitidez: 15,
      desfoque: 0,
      vinheta: 12,
      pretoEBranco: false,
      sepia: false,
    },
  },
  {
    id: 'alto_contraste',
    rotulo: 'Impacto',
    ajustes: {
      brilho: 4,
      contraste: 38,
      saturacao: 16,
      exposicao: 0,
      matiz: 0,
      nitidez: 35,
      desfoque: 0,
      vinheta: 20,
      pretoEBranco: false,
      sepia: false,
    },
  },
  {
    id: 'vintage',
    rotulo: 'Vintage',
    ajustes: {
      brilho: 5,
      contraste: -8,
      saturacao: -22,
      exposicao: 6,
      matiz: 10,
      nitidez: 0,
      desfoque: 0,
      vinheta: 35,
      pretoEBranco: false,
      sepia: false,
    },
  },
  {
    id: 'noturno',
    rotulo: 'Noturno',
    ajustes: {
      brilho: -10,
      contraste: 26,
      saturacao: 14,
      exposicao: -6,
      matiz: -22,
      nitidez: 20,
      desfoque: 0,
      vinheta: 40,
      pretoEBranco: false,
      sepia: false,
    },
  },
  {
    id: 'pastel',
    rotulo: 'Pastel',
    ajustes: {
      brilho: 14,
      contraste: -12,
      saturacao: -16,
      exposicao: 12,
      matiz: 4,
      nitidez: 0,
      desfoque: 0,
      vinheta: 0,
      pretoEBranco: false,
      sepia: false,
    },
  },
  {
    id: 'retro',
    rotulo: 'Retrô',
    ajustes: {
      brilho: -2,
      contraste: 18,
      saturacao: 24,
      exposicao: -2,
      matiz: 22,
      nitidez: 12,
      desfoque: 0,
      vinheta: 28,
      pretoEBranco: false,
      sepia: false,
    },
  },
  {
    id: 'preto_e_branco',
    rotulo: 'P&B',
    ajustes: {
      brilho: 2,
      contraste: 22,
      saturacao: -100,
      exposicao: 0,
      matiz: 0,
      nitidez: 15,
      desfoque: 0,
      vinheta: 25,
      pretoEBranco: true,
      sepia: false,
    },
  },
  {
    id: 'sepia',
    rotulo: 'Sépia',
    ajustes: {
      brilho: 4,
      contraste: 12,
      saturacao: -10,
      exposicao: 0,
      matiz: 0,
      nitidez: 0,
      desfoque: 0,
      vinheta: 25,
      pretoEBranco: false,
      sepia: true,
    },
  },
  {
    id: 'filme',
    rotulo: 'Filme',
    ajustes: {
      brilho: 2,
      contraste: 12,
      saturacao: -10,
      exposicao: 0,
      matiz: 0,
      nitidez: 0,
      desfoque: 0,
      vinheta: 22,
      pretoEBranco: false,
      sepia: false,
      temperatura: 14,
      desbotar: 22,
      granulacao: 28,
    },
  },
  {
    id: 'dourado',
    rotulo: 'Dourado',
    ajustes: {
      brilho: 6,
      contraste: 10,
      saturacao: 14,
      exposicao: 4,
      matiz: 0,
      nitidez: 10,
      desfoque: 0,
      vinheta: 15,
      pretoEBranco: false,
      sepia: false,
      temperatura: 45,
      tonalidade: 6,
    },
  },
  {
    id: 'artico',
    rotulo: 'Ártico',
    ajustes: {
      brilho: 4,
      contraste: 14,
      saturacao: -18,
      exposicao: 6,
      matiz: 0,
      nitidez: 15,
      desfoque: 0,
      vinheta: 10,
      pretoEBranco: false,
      sepia: false,
      temperatura: -45,
      desbotar: 10,
    },
  },
]

const PRESETS_COR_EXTRAS: PresetCorVideo[] = [
  {
    id: 'neon',
    rotulo: 'Neon',
    ajustes: {
      brilho: -4,
      contraste: 30,
      saturacao: 45,
      nitidez: 20,
      vinheta: 25,
      temperatura: -15,
      tonalidade: 30,
    },
  },
  {
    id: 'por_do_sol',
    rotulo: 'Pôr do sol',
    ajustes: {
      brilho: 4,
      contraste: 10,
      saturacao: 20,
      vinheta: 20,
      temperatura: 55,
      tonalidade: 18,
    },
  },
  {
    id: 'blockbuster',
    rotulo: 'Blockbuster',
    ajustes: {
      contraste: 22,
      saturacao: 10,
      matiz: -6,
      nitidez: 15,
      vinheta: 18,
      temperatura: 20,
      tonalidade: -12,
    },
  },
  {
    id: 'tropical',
    rotulo: 'Tropical',
    ajustes: {
      brilho: 6,
      contraste: 12,
      saturacao: 40,
      matiz: 6,
      nitidez: 10,
      temperatura: 18,
    },
  },
  {
    id: 'matte',
    rotulo: 'Fosco',
    ajustes: {
      brilho: 4,
      contraste: -14,
      saturacao: -20,
      desbotar: 35,
    },
  },
  {
    id: 'vhs',
    rotulo: 'VHS',
    ajustes: {
      contraste: -6,
      saturacao: 20,
      desfoque: 8,
      temperatura: 8,
      desbotar: 18,
      granulacao: 30,
      linhasTv: 45,
    },
  },
  {
    id: 'noir',
    rotulo: 'Noir',
    ajustes: {
      brilho: -8,
      contraste: 45,
      saturacao: -100,
      nitidez: 20,
      vinheta: 55,
      pretoEBranco: true,
      granulacao: 18,
    },
  },
  {
    id: 'negativo',
    rotulo: 'Negativo',
    ajustes: {
      contraste: 10,
      inverterCores: true,
    },
  },
]

const NEUTRO_COR_BASE: Partial<AjustesVideo> = {
  brilho: 0,
  contraste: 0,
  saturacao: 0,
  exposicao: 0,
  matiz: 0,
  nitidez: 0,
  desfoque: 0,
  vinheta: 0,
  pretoEBranco: false,
  sepia: false,
}

export const PRESETS_COR_VIDEO: PresetCorVideo[] = [...PRESETS_COR_BASE, ...PRESETS_COR_EXTRAS].map(
  (preset) => ({
    ...preset,
    ajustes: { ...NEUTRO_COR_BASE, ...NEUTRO_EFEITOS_COR, ...preset.ajustes },
  })
)

export const INTENSIDADE_ESTILO_MINIMA = 10
export const PASSO_INTENSIDADE_ESTILO = 5
const INTENSIDADE_ESTILO_MAXIMA = 100
const LIMIAR_LIGAR_OPCAO_ESTILO = 50

export function ajustesDoEstilo(
  preset: PresetCorVideo,
  intensidade: number = INTENSIDADE_ESTILO_MAXIMA
): Partial<AjustesVideo> {
  const fator = intensidade / INTENSIDADE_ESTILO_MAXIMA
  const resultado: Record<string, unknown> = {}
  for (const [chave, valor] of Object.entries(preset.ajustes)) {
    if (typeof valor === 'number') {
      resultado[chave] = Math.round(valor * fator)
      continue
    }
    if (typeof valor === 'boolean') {
      resultado[chave] = valor && intensidade >= LIMIAR_LIGAR_OPCAO_ESTILO
      continue
    }
    resultado[chave] = valor
  }
  return resultado as Partial<AjustesVideo>
}

function bateComEstilo(ajustes: AjustesVideo, alvo: Partial<AjustesVideo>): boolean {
  return Object.entries(alvo).every(
    ([chave, valor]) => ajustes[chave as keyof AjustesVideo] === valor
  )
}

export function estiloAtivoAtual(
  ajustes: AjustesVideo
): { id: string; intensidade: number } | null {
  for (
    let intensidade = INTENSIDADE_ESTILO_MAXIMA;
    intensidade >= INTENSIDADE_ESTILO_MINIMA;
    intensidade -= PASSO_INTENSIDADE_ESTILO
  ) {
    for (const preset of PRESETS_COR_VIDEO) {
      if (preset.id === 'original' && intensidade < INTENSIDADE_ESTILO_MAXIMA) continue
      if (bateComEstilo(ajustes, ajustesDoEstilo(preset, intensidade))) {
        return { id: preset.id, intensidade }
      }
    }
  }
  return null
}

export function normalizarAjustesVideo(parcial?: Partial<AjustesVideo> | null): AjustesVideo {
  if (!parcial) return { ...AJUSTES_PADRAO_VIDEO }
  return {
    ...AJUSTES_PADRAO_VIDEO,
    ...parcial,
    desfoque:
      typeof parcial.desfoque === 'number' ? Math.max(0, Math.min(100, parcial.desfoque)) : 0,
    zoom: typeof parcial.zoom === 'number' ? Math.max(100, Math.min(200, parcial.zoom)) : 100,
    textoSobreposicao:
      typeof parcial.textoSobreposicao === 'string' ? parcial.textoSobreposicao : '',
    tamanhoTexto:
      typeof parcial.tamanhoTexto === 'number'
        ? Math.max(18, Math.min(72, parcial.tamanhoTexto))
        : 36,
    corTexto: typeof parcial.corTexto === 'string' ? parcial.corTexto : '#FFFFFF',
    fundoTexto: typeof parcial.fundoTexto === 'boolean' ? parcial.fundoTexto : true,
    temperatura: limitarNumero(parcial.temperatura, -100, 100, 0),
    tonalidade: limitarNumero(parcial.tonalidade, -100, 100, 0),
    desbotar: limitarNumero(parcial.desbotar, 0, 100, 0),
    granulacao: limitarNumero(parcial.granulacao, 0, 100, 0),
    linhasTv: limitarNumero(parcial.linhasTv, 0, 100, 0),
    posicaoCorteX: limitarNumero(parcial.posicaoCorteX, -100, 100, 0),
    posicaoCorteY: limitarNumero(parcial.posicaoCorteY, -100, 100, 0),
    enquadramento: OPCOES_ENQUADRAMENTO_VIDEO.some((opcao) => opcao.valor === parcial.enquadramento)
      ? (parcial.enquadramento as EnquadramentoVideo)
      : 'preencher',
    carimboData: OPCOES_CARIMBO_DATA_VIDEO.some((opcao) => opcao.valor === parcial.carimboData)
      ? (parcial.carimboData as CarimboDataVideo)
      : 'nenhum',
    inverterCores: typeof parcial.inverterCores === 'boolean' ? parcial.inverterCores : false,
    molduraEspessura: limitarNumero(parcial.molduraEspessura, 0, MOLDURA_ESPESSURA_MAXIMA, 0),
    molduraCor: corHexValida(parcial.molduraCor),
    opacidadeTexto: limitarNumero(parcial.opacidadeTexto, OPACIDADE_TEXTO_MINIMA, 100, 100),
    alinhamentoTexto: OPCOES_ALINHAMENTO_TEXTO_VIDEO.some(
      (opcao) => opcao.valor === parcial.alinhamentoTexto
    )
      ? (parcial.alinhamentoTexto as AlinhamentoTextoVideo)
      : 'centro',
    graves: limitarNumero(
      parcial.graves,
      -GANHO_EQUALIZADOR_MAXIMO_DB,
      GANHO_EQUALIZADOR_MAXIMO_DB,
      0
    ),
    agudos: limitarNumero(
      parcial.agudos,
      -GANHO_EQUALIZADOR_MAXIMO_DB,
      GANHO_EQUALIZADOR_MAXIMO_DB,
      0
    ),
    posicaoCarimbo: OPCOES_POSICAO_CARIMBO_VIDEO.some(
      (opcao) => opcao.valor === parcial.posicaoCarimbo
    )
      ? (parcial.posicaoCarimbo as PosicaoCarimboVideo)
      : 'inf_dir',
  }
}

function corHexValida(valor: unknown): string {
  if (typeof valor !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(valor)) return '#FFFFFF'
  return valor.toUpperCase()
}

function limitarNumero(valor: unknown, minimo: number, maximo: number, padrao: number): number {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return padrao
  return Math.max(minimo, Math.min(maximo, Math.round(valor)))
}

export function montarCssFilterVideo(ajustes: Partial<AjustesVideo>): string {
  const brilho = ajustes.brilho ?? 0
  const contraste = ajustes.contraste ?? 0
  const saturacao = ajustes.saturacao ?? 0
  const exposicao = ajustes.exposicao ?? 0
  const matiz = ajustes.matiz ?? 0
  const desfoque = ajustes.desfoque ?? 0
  const pretoEBranco = ajustes.pretoEBranco ?? false
  const sepia = ajustes.sepia ?? false

  const brilhoFator = Math.max(0.2, 1 + brilho / 120 + exposicao / 160)
  const contrasteFator = Math.max(0.2, 1 + contraste / 100)
  const saturacaoFator = pretoEBranco ? 0 : Math.max(0, 1 + saturacao / 100)

  const filtros = [
    `brightness(${brilhoFator.toFixed(3)})`,
    `contrast(${contrasteFator.toFixed(3)})`,
    `saturate(${saturacaoFator.toFixed(3)})`,
  ]

  if (matiz !== 0) {
    filtros.push(`hue-rotate(${matiz}deg)`)
  }
  if (sepia && !pretoEBranco) {
    filtros.push('sepia(0.9)')
  }
  if (ajustes.inverterCores) {
    filtros.push('invert(1)')
  }
  if (desfoque > 0) {
    const px = ((desfoque / 100) * 8).toFixed(2)
    filtros.push(`blur(${px}px)`)
  }

  return filtros.join(' ')
}

export function montarCssTransformVideo(ajustes: AjustesVideo): string {
  const partes: string[] = []
  if (ajustes.rotacao !== 0) {
    partes.push(`rotate(${ajustes.rotacao}deg)`)
  }
  const escalaZoom = ajustes.zoom > 100 ? ajustes.zoom / 100 : 1
  const escalaX = ajustes.espelharHorizontal ? -escalaZoom : escalaZoom
  const escalaY = ajustes.espelharVertical ? -escalaZoom : escalaZoom
  if (escalaX !== 1 || escalaY !== 1) {
    partes.push(`scale(${escalaX.toFixed(3)}, ${escalaY.toFixed(3)})`)
  }
  return partes.length > 0 ? partes.join(' ') : 'none'
}

export function obterAspectoCssProporcao(proporcao: ProporcaoVideo): string | null {
  return OPCOES_PROPORCAO_VIDEO.find((item) => item.valor === proporcao)?.aspectoCss ?? null
}

export function contarAjustesCorAtivos(ajustes: AjustesVideo): number {
  let total = 0
  if (ajustes.brilho !== 0) total += 1
  if (ajustes.contraste !== 0) total += 1
  if (ajustes.saturacao !== 0) total += 1
  if (ajustes.exposicao !== 0) total += 1
  if (ajustes.matiz !== 0) total += 1
  if (ajustes.nitidez !== 0) total += 1
  if (ajustes.desfoque !== 0) total += 1
  if (ajustes.vinheta !== 0) total += 1
  if (ajustes.temperatura !== 0) total += 1
  if (ajustes.tonalidade !== 0) total += 1
  if (ajustes.pretoEBranco) total += 1
  if (ajustes.sepia) total += 1
  return total
}

export function contarAjustesEfeitosAtivos(ajustes: AjustesVideo): number {
  let total = 0
  if (ajustes.desbotar !== 0) total += 1
  if (ajustes.granulacao !== 0) total += 1
  if (ajustes.linhasTv !== 0) total += 1
  if (ajustes.estabilizar) total += 1
  if (ajustes.inverterCores) total += 1
  return total
}

export function contarAjustesQuadroAtivos(ajustes: AjustesVideo): number {
  let total = 0
  if (ajustes.proporcao !== 'original') total += 1
  if (ajustes.proporcao !== 'original' && ajustes.enquadramento !== 'preencher') total += 1
  if (ajustes.posicaoCorteX !== 0 || ajustes.posicaoCorteY !== 0) total += 1
  if (ajustes.rotacao !== 0) total += 1
  if (ajustes.zoom !== 100) total += 1
  if (ajustes.espelharHorizontal) total += 1
  if (ajustes.espelharVertical) total += 1
  if (ajustes.molduraEspessura > 0) total += 1
  return total
}

export function contarAjustesAudioAtivos(ajustes: AjustesVideo): number {
  let total = 0
  if (ajustes.volume !== 100 || ajustes.mudo) total += 1
  if (ajustes.velocidade !== 1) total += 1
  if (ajustes.fadeInSegundos > 0) total += 1
  if (ajustes.fadeOutSegundos > 0) total += 1
  if (ajustes.normalizarVolume) total += 1
  if (ajustes.reduzirRuido) total += 1
  if (ajustes.realcarVoz) total += 1
  if (ajustes.graves !== 0 || ajustes.agudos !== 0) total += 1
  return total
}

export function contarAjustesTextoAtivos(ajustes: AjustesVideo): number {
  const texto = ajustes.textoSobreposicao.trim().length > 0 ? 1 : 0
  const carimbo = ajustes.carimboData !== 'nenhum' ? 1 : 0
  return texto + carimbo
}

export const OPCOES_ENQUADRAMENTO_VIDEO: Array<{
  valor: EnquadramentoVideo
  rotulo: string
  detalhe: string
}> = [
  { valor: 'preencher', rotulo: 'Cortar', detalhe: 'Preenche a tela cortando as bordas' },
  { valor: 'desfocado', rotulo: 'Fundo desfocado', detalhe: 'Vídeo inteiro com o fundo borrado' },
  { valor: 'barras', rotulo: 'Barras pretas', detalhe: 'Vídeo inteiro com faixas pretas' },
]

export const OPCOES_CARIMBO_DATA_VIDEO: Array<{ valor: CarimboDataVideo; rotulo: string }> = [
  { valor: 'nenhum', rotulo: 'Sem data' },
  { valor: 'data', rotulo: 'Data' },
  { valor: 'data_hora', rotulo: 'Data e hora' },
]

export const OPCOES_POSICAO_CARIMBO_VIDEO: Array<{
  valor: PosicaoCarimboVideo
  rotulo: string
}> = [
  { valor: 'sup_esq', rotulo: 'Sup. esquerdo' },
  { valor: 'sup_dir', rotulo: 'Sup. direito' },
  { valor: 'inf_esq', rotulo: 'Inf. esquerdo' },
  { valor: 'inf_dir', rotulo: 'Inf. direito' },
]

export const PARTES_RAPIDAS_SEGUNDOS = [15, 30, 60, 90]

const COR_QUENTE = '#FF9A3C'
const COR_FRIA = '#3C8DFF'
const COR_MAGENTA = '#E040FB'
const COR_VERDE = '#3DDC84'
const OPACIDADE_MAXIMA_TOM = 0.55
const CLARIDADE_MAXIMA_DESBOTAR = 70
const OPACIDADE_MAXIMA_GRANULACAO = 0.55
const OPACIDADE_MAXIMA_LINHAS = 0.5
const LINHAS_TV_POR_ALTURA = 180

export interface CamadaCorVideo {
  cor: string
  opacidade: number
  mistura: 'soft-light' | 'lighten'
}

export function montarCamadasCorVideo(ajustes: Partial<AjustesVideo>): CamadaCorVideo[] {
  const camadas: CamadaCorVideo[] = []
  const temperatura = ajustes.temperatura ?? 0
  const tonalidade = ajustes.tonalidade ?? 0
  const desbotar = ajustes.desbotar ?? 0

  if (temperatura !== 0) {
    camadas.push({
      cor: temperatura > 0 ? COR_QUENTE : COR_FRIA,
      opacidade: (Math.abs(temperatura) / 100) * OPACIDADE_MAXIMA_TOM,
      mistura: 'soft-light',
    })
  }
  if (tonalidade !== 0) {
    camadas.push({
      cor: tonalidade > 0 ? COR_MAGENTA : COR_VERDE,
      opacidade: (Math.abs(tonalidade) / 100) * OPACIDADE_MAXIMA_TOM,
      mistura: 'soft-light',
    })
  }
  if (desbotar > 0) {
    const claridade = Math.round((desbotar / 100) * CLARIDADE_MAXIMA_DESBOTAR)
    camadas.push({
      cor: `rgb(${claridade}, ${claridade}, ${claridade})`,
      opacidade: 1,
      mistura: 'lighten',
    })
  }
  return camadas
}

export function opacidadeGranulacao(granulacao: number): number {
  return (granulacao / 100) * OPACIDADE_MAXIMA_GRANULACAO
}

export function montarFundoLinhasTv(linhasTv: number): string | null {
  if (linhasTv <= 0) return null
  const opacidade = ((linhasTv / 100) * OPACIDADE_MAXIMA_LINHAS).toFixed(2)
  const passo = 100 / LINHAS_TV_POR_ALTURA
  return `repeating-linear-gradient(to bottom, rgba(0,0,0,${opacidade}) 0, rgba(0,0,0,${opacidade}) ${(passo / 2).toFixed(4)}%, transparent ${(passo / 2).toFixed(4)}%, transparent ${passo.toFixed(4)}%)`
}

export function posicaoObjetoCorte(ajustes: AjustesVideo): string {
  const x = 50 + ajustes.posicaoCorteX / 2
  const y = 50 + ajustes.posicaoCorteY / 2
  return `${x}% ${y}%`
}

export function formatarCarimboData(dataIso: string, formato: CarimboDataVideo): string {
  if (formato === 'nenhum') return ''
  const data = dataIso ? new Date(dataIso) : new Date()
  const valida = Number.isNaN(data.getTime()) ? new Date() : data
  const doisDigitos = (valor: number) => String(valor).padStart(2, '0')
  const dia = `${doisDigitos(valida.getDate())}/${doisDigitos(valida.getMonth() + 1)}/${valida.getFullYear()}`
  if (formato === 'data') return dia
  return `${dia} ${doisDigitos(valida.getHours())}:${doisDigitos(valida.getMinutes())}`
}
