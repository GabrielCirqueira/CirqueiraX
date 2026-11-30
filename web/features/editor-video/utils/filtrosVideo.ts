import type {
  AjustesVideo,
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
  pretoEBranco: false,
  sepia: false,
  proporcao: 'original',
  rotacao: 0,
  zoom: 100,
  espelharHorizontal: false,
  espelharVertical: false,
  volume: 100,
  mudo: false,
  velocidade: 1,
  fadeInSegundos: 0,
  fadeOutSegundos: 0,
  textoSobreposicao: '',
  posicaoTexto: 'rodape',
  tamanhoTexto: 36,
  corTexto: '#FFFFFF',
  fundoTexto: true,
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

export const PRESETS_COR_VIDEO: PresetCorVideo[] = [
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
]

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
  }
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
  if (ajustes.pretoEBranco) total += 1
  if (ajustes.sepia) total += 1
  return total
}

export function contarAjustesQuadroAtivos(ajustes: AjustesVideo): number {
  let total = 0
  if (ajustes.proporcao !== 'original') total += 1
  if (ajustes.rotacao !== 0) total += 1
  if (ajustes.zoom !== 100) total += 1
  if (ajustes.espelharHorizontal) total += 1
  if (ajustes.espelharVertical) total += 1
  return total
}

export function contarAjustesAudioAtivos(ajustes: AjustesVideo): number {
  let total = 0
  if (ajustes.volume !== 100 || ajustes.mudo) total += 1
  if (ajustes.velocidade !== 1) total += 1
  if (ajustes.fadeInSegundos > 0) total += 1
  if (ajustes.fadeOutSegundos > 0) total += 1
  return total
}

export function contarAjustesTextoAtivos(ajustes: AjustesVideo): number {
  return ajustes.textoSobreposicao.trim().length > 0 ? 1 : 0
}

export function presetAtivoAtual(ajustes: AjustesVideo): string | null {
  for (const preset of PRESETS_COR_VIDEO) {
    const bate = Object.entries(preset.ajustes).every(
      ([chave, valor]) => ajustes[chave as keyof AjustesVideo] === valor
    )
    if (bate) return preset.id
  }
  return null
}
