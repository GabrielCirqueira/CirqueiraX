import type { AjustesVideo } from '../types'
import { montarCssFilterVideo } from './filtrosVideo'

const LARGURA_MINIATURA = 144
const ALTURA_MINIATURA = 81
const QUANTIDADE_FRAMES_FILMSTRIP = 10

function aguardarEvento(
  alvo: HTMLVideoElement,
  evento: string,
  signal: AbortSignal
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('cancelado'))
      return
    }
    const aoDisparar = () => {
      limpar()
      resolve()
    }
    const aoErro = () => {
      limpar()
      reject(new Error('erro_video'))
    }
    const aoCancelar = () => {
      limpar()
      reject(new Error('cancelado'))
    }
    const limpar = () => {
      alvo.removeEventListener(evento, aoDisparar)
      alvo.removeEventListener('error', aoErro)
      signal.removeEventListener('abort', aoCancelar)
    }
    alvo.addEventListener(evento, aoDisparar, { once: true })
    alvo.addEventListener('error', aoErro, { once: true })
    signal.addEventListener('abort', aoCancelar, { once: true })
  })
}

function aguardarPausaCurta(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('cancelado'))
      return
    }
    const id = window.setTimeout(resolve, ms)
    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(id)
        reject(new Error('cancelado'))
      },
      { once: true }
    )
  })
}

export async function gerarMiniaturasFilmstrip(
  urlVideo: string,
  signal: AbortSignal
): Promise<{ quadros: string[]; quadroReferencia: string | null }> {
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.crossOrigin = 'anonymous'
  video.src = urlVideo

  const canvas = document.createElement('canvas')
  canvas.width = LARGURA_MINIATURA
  canvas.height = ALTURA_MINIATURA
  const ctx = canvas.getContext('2d')
  if (!ctx) return { quadros: [], quadroReferencia: null }

  const quadros: string[] = []
  let quadroReferencia: string | null = null

  try {
    await aguardarEvento(video, 'loadedmetadata', signal)
    const duracao = video.duration
    if (!Number.isFinite(duracao) || duracao <= 0) {
      return { quadros: [], quadroReferencia: null }
    }

    const total = Math.min(QUANTIDADE_FRAMES_FILMSTRIP, Math.max(4, Math.ceil(duracao / 2)))
    for (let i = 0; i < total; i++) {
      if (signal.aborted) break
      const instante = Math.min(duracao - 0.05, ((i + 0.5) / total) * duracao)
      video.currentTime = Math.max(0, instante)
      await aguardarEvento(video, 'seeked', signal)
      ctx.drawImage(video, 0, 0, LARGURA_MINIATURA, ALTURA_MINIATURA)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.55)
      quadros.push(dataUrl)
      if (i === Math.floor(total / 3)) {
        quadroReferencia = dataUrl
      }
      await aguardarPausaCurta(25, signal)
    }

    if (!quadroReferencia && quadros.length > 0) {
      quadroReferencia = quadros[0] ?? null
    }
  } catch {
    return { quadros, quadroReferencia }
  } finally {
    video.src = ''
    video.load()
  }

  return { quadros, quadroReferencia }
}

export function capturarFrameVideoComoPng(
  video: HTMLVideoElement,
  ajustes: AjustesVideo,
  nomeBase: string
): boolean {
  const larguraOriginal = video.videoWidth
  const alturaOriginal = video.videoHeight
  if (larguraOriginal <= 0 || alturaOriginal <= 0) return false

  const rotacionado90 = ajustes.rotacao === 90 || ajustes.rotacao === 270
  const larguraRot = rotacionado90 ? alturaOriginal : larguraOriginal
  const alturaRot = rotacionado90 ? larguraOriginal : alturaOriginal

  let larguraFinal = larguraRot
  let alturaFinal = alturaRot

  const mapaProporcoes: Record<string, [number, number]> = {
    '16:9': [16, 9],
    '9:16': [9, 16],
    '1:1': [1, 1],
    '4:5': [4, 5],
  }
  const alvoProp = mapaProporcoes[ajustes.proporcao]
  if (alvoProp) {
    const razao = alvoProp[0] / alvoProp[1]
    if (larguraRot / alturaRot > razao) {
      larguraFinal = Math.round(alturaRot * razao)
    }
    if (larguraRot / alturaRot < razao) {
      alturaFinal = Math.round(larguraRot / razao)
    }
  }

  const canvas = document.createElement('canvas')
  canvas.width = larguraFinal
  canvas.height = alturaFinal
  const ctx = canvas.getContext('2d')
  if (!ctx) return false

  ctx.save()
  ctx.filter = montarCssFilterVideo(ajustes)
  ctx.translate(larguraFinal / 2, alturaFinal / 2)
  if (ajustes.rotacao !== 0) {
    ctx.rotate((ajustes.rotacao * Math.PI) / 180)
  }
  ctx.scale(ajustes.espelharHorizontal ? -1 : 1, ajustes.espelharVertical ? -1 : 1)
  ctx.drawImage(video, -larguraOriginal / 2, -alturaOriginal / 2, larguraOriginal, alturaOriginal)
  ctx.restore()

  if (ajustes.vinheta > 0) {
    const raio = Math.max(larguraFinal, alturaFinal) * 0.72
    const grad = ctx.createRadialGradient(
      larguraFinal / 2,
      alturaFinal / 2,
      raio * 0.35,
      larguraFinal / 2,
      alturaFinal / 2,
      raio
    )
    grad.addColorStop(0, 'rgba(0,0,0,0)')
    grad.addColorStop(1, `rgba(0,0,0,${((ajustes.vinheta / 100) * 0.78).toFixed(2)})`)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, larguraFinal, alturaFinal)
  }

  const link = document.createElement('a')
  const limpo = nomeBase.replace(/\.[^/.]+$/, '').trim() || 'frame_video'
  link.download = `${limpo}_frame.png`
  link.href = canvas.toDataURL('image/png')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  return true
}
