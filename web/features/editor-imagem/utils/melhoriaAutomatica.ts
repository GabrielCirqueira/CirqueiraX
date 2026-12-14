import type { AjustesImagem } from '../types'

const LADO_ANALISE = 240
const FORCA_TEMPERATURA = 0.18
const FORCA_TONALIDADE_VERDE = 0.12
const FORCA_TONALIDADE_LATERAIS = 0.06

const limitar = (valor: number, minimo: number, maximo: number) =>
  Math.round(Math.min(maximo, Math.max(minimo, valor)))

function percentil(histograma: number[], total: number, fracao: number): number {
  let acumulado = 0
  for (let i = 0; i < histograma.length; i += 1) {
    acumulado += histograma[i] ?? 0
    if (acumulado >= total * fracao) return i / 255
  }
  return 1
}

/** Calcula, só com a estatística dos pixels, os ajustes que deixam a foto mais equilibrada. */
export function calcularMelhoria(pixels: Uint8ClampedArray): Partial<AjustesImagem> {
  const histograma = new Array<number>(256).fill(0)
  const neutros = { r: 0, g: 0, b: 0, total: 0 }
  let croma = 0
  let total = 0

  for (let i = 0; i < pixels.length; i += 4) {
    if ((pixels[i + 3] ?? 0) < 128) continue
    const r = pixels[i] ?? 0
    const g = pixels[i + 1] ?? 0
    const b = pixels[i + 2] ?? 0
    const luz = 0.213 * r + 0.715 * g + 0.072 * b
    const diferenca = Math.max(r, g, b) - Math.min(r, g, b)
    histograma[Math.round(luz)] = (histograma[Math.round(luz)] ?? 0) + 1
    croma += diferenca / 255
    total += 1
    if (luz > 60 && luz < 235 && diferenca < 45) {
      neutros.r += r
      neutros.g += g
      neutros.b += b
      neutros.total += 1
    }
  }
  if (total === 0) return {}

  const p5 = percentil(histograma, total, 0.05)
  const p50 = percentil(histograma, total, 0.5)
  const p90 = percentil(histograma, total, 0.9)
  const p95 = percentil(histograma, total, 0.95)

  const ganho = 0.5 / Math.max(p50, 0.08)
  const ganhoSemEstourar = Math.max(1, 0.98 / Math.max(p95, 0.05))
  const exposicao = limitar(Math.log2(Math.min(ganho, ganhoSemEstourar * 1.05)) * 65, -30, 45)

  let temperatura = 0
  let tonalidade = 0
  if (neutros.total > total * 0.05) {
    const r = neutros.r / neutros.total
    const g = neutros.g / neutros.total
    const b = neutros.b / neutros.total
    temperatura = limitar((((b - r) / (FORCA_TEMPERATURA * (r + b))) * 100 * 2) / 3, -30, 30)
    const media = (r + b) / 2
    tonalidade = limitar(
      (((g - media) / (g * FORCA_TONALIDADE_VERDE + media * FORCA_TONALIDADE_LATERAIS)) * 100) / 2,
      -20,
      20
    )
  }

  const cromaMedio = croma / total
  return {
    exposicao,
    brilho: 0,
    contraste: limitar(6 + (0.65 - (p95 - p5)) * 50, 0, 25),
    sombras: limitar((0.28 - p5) * 90, 0, 35),
    realces: limitar(-(p90 - 0.8) * 140, -35, 0),
    saturacao: limitar((0.22 - cromaMedio) * 80, 2, 18),
    temperatura,
    tonalidade,
    nitidez: 20,
    suavizarRuido: p50 < 0.3 ? 45 : 25,
  }
}

export async function analisarMelhoria(miniatura: Blob): Promise<Partial<AjustesImagem>> {
  const bitmap = await createImageBitmap(miniatura)
  try {
    const escala = Math.min(1, LADO_ANALISE / Math.max(bitmap.width, bitmap.height, 1))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * escala))
    canvas.height = Math.max(1, Math.round(bitmap.height * escala))
    const contexto = canvas.getContext('2d', { willReadFrequently: true })
    if (!contexto) return {}
    contexto.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return calcularMelhoria(contexto.getImageData(0, 0, canvas.width, canvas.height).data)
  } finally {
    bitmap.close()
  }
}
