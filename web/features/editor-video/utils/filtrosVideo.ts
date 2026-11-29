import type { AjustesVideo, PresetCorVideo } from '../types'

export const AJUSTES_PADRAO_VIDEO: AjustesVideo = {
  brilho: 0,
  contraste: 0,
  saturacao: 0,
  exposicao: 0,
  matiz: 0,
  nitidez: 0,
  pretoEBranco: false,
  sepia: false,
  rotacao: 0,
  espelharHorizontal: false,
  espelharVertical: false,
  volume: 100,
  mudo: false,
  velocidade: 1,
}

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
      pretoEBranco: false,
      sepia: true,
    },
  },
]

export function montarCssFilterVideo(ajustes: AjustesVideo): string {
  const brilhoFator = Math.max(0.2, 1 + ajustes.brilho / 120 + ajustes.exposicao / 160)
  const contrasteFator = Math.max(0.2, 1 + ajustes.contraste / 100)
  const saturacaoFator = ajustes.pretoEBranco ? 0 : Math.max(0, 1 + ajustes.saturacao / 100)

  const filtros = [
    `brightness(${brilhoFator.toFixed(3)})`,
    `contrast(${contrasteFator.toFixed(3)})`,
    `saturate(${saturacaoFator.toFixed(3)})`,
  ]

  if (ajustes.matiz !== 0) {
    filtros.push(`hue-rotate(${ajustes.matiz}deg)`)
  }
  if (ajustes.sepia && !ajustes.pretoEBranco) {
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

export function possuiAjustesAtivos(ajustes: AjustesVideo): boolean {
  return (
    ajustes.brilho !== 0 ||
    ajustes.contraste !== 0 ||
    ajustes.saturacao !== 0 ||
    ajustes.exposicao !== 0 ||
    ajustes.matiz !== 0 ||
    ajustes.nitidez !== 0 ||
    ajustes.pretoEBranco ||
    ajustes.sepia ||
    ajustes.rotacao !== 0 ||
    ajustes.espelharHorizontal ||
    ajustes.espelharVertical ||
    ajustes.volume !== 100 ||
    ajustes.mudo ||
    ajustes.velocidade !== 1
  )
}

export function contarAjustesCorAtivos(ajustes: AjustesVideo): number {
  let total = 0
  if (ajustes.brilho !== 0) total += 1
  if (ajustes.contraste !== 0) total += 1
  if (ajustes.saturacao !== 0) total += 1
  if (ajustes.exposicao !== 0) total += 1
  if (ajustes.matiz !== 0) total += 1
  if (ajustes.nitidez !== 0) total += 1
  if (ajustes.pretoEBranco) total += 1
  if (ajustes.sepia) total += 1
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
