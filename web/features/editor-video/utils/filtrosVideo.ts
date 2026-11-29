import type { AjustesVideo, PresetCorVideo, ProporcaoVideo } from '../types'

export const AJUSTES_PADRAO_VIDEO: AjustesVideo = {
  brilho: 0,
  contraste: 0,
  saturacao: 0,
  exposicao: 0,
  matiz: 0,
  nitidez: 0,
  vinheta: 0,
  pretoEBranco: false,
  sepia: false,
  proporcao: 'original',
  rotacao: 0,
  espelharHorizontal: false,
  espelharVertical: false,
  volume: 100,
  mudo: false,
  velocidade: 1,
  fadeInSegundos: 0,
  fadeOutSegundos: 0,
}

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
      vinheta: 20,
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
      vinheta: 25,
      pretoEBranco: false,
      sepia: true,
    },
  },
]

export function montarCssFilterVideo(ajustes: Partial<AjustesVideo>): string {
  const brilho = ajustes.brilho ?? 0
  const contraste = ajustes.contraste ?? 0
  const saturacao = ajustes.saturacao ?? 0
  const exposicao = ajustes.exposicao ?? 0
  const matiz = ajustes.matiz ?? 0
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

  return filtros.join(' ')
}

export function montarCssTransformVideo(ajustes: AjustesVideo): string {
  const partes: string[] = []
  if (ajustes.rotacao !== 0) {
    partes.push(`rotate(${ajustes.rotacao}deg)`)
  }
  if (ajustes.espelharHorizontal) {
    partes.push('scaleX(-1)')
  }
  if (ajustes.espelharVertical) {
    partes.push('scaleY(-1)')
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
  if (ajustes.vinheta !== 0) total += 1
  if (ajustes.pretoEBranco) total += 1
  if (ajustes.sepia) total += 1
  return total
}

export function contarAjustesQuadroAtivos(ajustes: AjustesVideo): number {
  let total = 0
  if (ajustes.proporcao !== 'original') total += 1
  if (ajustes.rotacao !== 0) total += 1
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

export function presetAtivoAtual(ajustes: AjustesVideo): string | null {
  for (const preset of PRESETS_COR_VIDEO) {
    const bate = Object.entries(preset.ajustes).every(
      ([chave, valor]) => ajustes[chave as keyof AjustesVideo] === valor
    )
    if (bate) return preset.id
  }
  return null
}
