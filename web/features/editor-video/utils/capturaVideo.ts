import type { AjustesVideo } from '../types'
import { montarCamadasCorVideo, montarCssFilterVideo, opacidadeGranulacao } from './filtrosVideo'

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

const MAPA_PROPORCOES_CAPTURA: Record<string, [number, number]> = {
  '16:9': [16, 9],
  '9:16': [9, 16],
  '1:1': [1, 1],
  '4:5': [4, 5],
}
const DESFOQUE_FUNDO_CAPTURA_PX = 40
const LINHAS_TV_POR_ALTURA_CAPTURA = 180

function desenharVideoTransformado(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  ajustes: AjustesVideo,
  centroX: number,
  centroY: number,
  escala: number
): void {
  ctx.save()
  ctx.translate(centroX, centroY)
  if (ajustes.rotacao !== 0) ctx.rotate((ajustes.rotacao * Math.PI) / 180)
  ctx.scale(
    (ajustes.espelharHorizontal ? -1 : 1) * escala,
    (ajustes.espelharVertical ? -1 : 1) * escala
  )
  ctx.drawImage(
    video,
    -video.videoWidth / 2,
    -video.videoHeight / 2,
    video.videoWidth,
    video.videoHeight
  )
  ctx.restore()
}

function aplicarCamadasCaptura(
  ctx: CanvasRenderingContext2D,
  ajustes: AjustesVideo,
  largura: number,
  altura: number
): void {
  for (const camada of montarCamadasCorVideo(ajustes)) {
    ctx.save()
    ctx.globalCompositeOperation = camada.mistura
    ctx.globalAlpha = camada.opacidade
    ctx.fillStyle = camada.cor
    ctx.fillRect(0, 0, largura, altura)
    ctx.restore()
  }

  if (ajustes.vinheta > 0) {
    const raio = Math.max(largura, altura) * 0.72
    const grad = ctx.createRadialGradient(
      largura / 2,
      altura / 2,
      raio * 0.35,
      largura / 2,
      altura / 2,
      raio
    )
    grad.addColorStop(0, 'rgba(0,0,0,0)')
    grad.addColorStop(1, `rgba(0,0,0,${((ajustes.vinheta / 100) * 0.78).toFixed(2)})`)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, largura, altura)
  }

  const opacidadeGrao = opacidadeGranulacao(ajustes.granulacao)
  if (opacidadeGrao > 0) {
    const ruido = ctx.createImageData(largura, altura)
    for (let i = 0; i < ruido.data.length; i += 4) {
      const valor = Math.random() * 255
      ruido.data[i] = valor
      ruido.data[i + 1] = valor
      ruido.data[i + 2] = valor
      ruido.data[i + 3] = 255
    }
    const camadaRuido = document.createElement('canvas')
    camadaRuido.width = largura
    camadaRuido.height = altura
    camadaRuido.getContext('2d')?.putImageData(ruido, 0, 0)
    ctx.save()
    ctx.globalCompositeOperation = 'overlay'
    ctx.globalAlpha = opacidadeGrao
    ctx.drawImage(camadaRuido, 0, 0)
    ctx.restore()
  }

  if (ajustes.linhasTv > 0) {
    const passo = Math.max(2, altura / LINHAS_TV_POR_ALTURA_CAPTURA)
    ctx.save()
    ctx.fillStyle = `rgba(0,0,0,${((ajustes.linhasTv / 100) * 0.5).toFixed(2)})`
    for (let y = 0; y < altura; y += passo) {
      ctx.fillRect(0, y, largura, passo / 2)
    }
    ctx.restore()
  }
}

function desenharMolduraCaptura(
  ctx: CanvasRenderingContext2D,
  ajustes: AjustesVideo,
  largura: number,
  altura: number
): void {
  if (ajustes.molduraEspessura <= 0) return
  const espessura = Math.max(1, Math.trunc((largura * ajustes.molduraEspessura) / 200))
  ctx.save()
  ctx.fillStyle = ajustes.molduraCor
  ctx.fillRect(0, 0, largura, espessura)
  ctx.fillRect(0, altura - espessura, largura, espessura)
  ctx.fillRect(0, 0, espessura, altura)
  ctx.fillRect(largura - espessura, 0, espessura, altura)
  ctx.restore()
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

  const alvo = MAPA_PROPORCOES_CAPTURA[ajustes.proporcao]
  const razao = alvo ? alvo[0] / alvo[1] : larguraRot / alturaRot
  const encaixar = Boolean(alvo) && ajustes.enquadramento !== 'preencher'

  const larguraFinal = encaixar
    ? Math.round(Math.max(larguraRot, alturaRot * razao))
    : Math.round(Math.min(larguraRot, alturaRot * razao))
  const alturaFinal = encaixar
    ? Math.round(Math.max(alturaRot, larguraRot / razao))
    : Math.round(Math.min(alturaRot, larguraRot / razao))

  const canvas = document.createElement('canvas')
  canvas.width = larguraFinal
  canvas.height = alturaFinal
  const ctx = canvas.getContext('2d')
  if (!ctx) return false

  const filtro = montarCssFilterVideo(ajustes)

  if (encaixar) {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, larguraFinal, alturaFinal)
  }
  if (encaixar && ajustes.enquadramento === 'desfocado') {
    const escalaFundo = Math.max(larguraFinal / larguraRot, alturaFinal / alturaRot) * 1.1
    ctx.filter = `blur(${DESFOQUE_FUNDO_CAPTURA_PX}px) ${filtro}`
    desenharVideoTransformado(ctx, video, ajustes, larguraFinal / 2, alturaFinal / 2, escalaFundo)
  }

  const folgaX = (larguraRot - larguraFinal) / 2
  const folgaY = (alturaRot - alturaFinal) / 2
  const centroX = encaixar
    ? larguraFinal / 2
    : larguraFinal / 2 - (folgaX * ajustes.posicaoCorteX) / 100
  const centroY = encaixar
    ? alturaFinal / 2
    : alturaFinal / 2 - (folgaY * ajustes.posicaoCorteY) / 100

  ctx.filter = filtro
  desenharVideoTransformado(ctx, video, ajustes, centroX, centroY, 1)
  ctx.filter = 'none'

  aplicarCamadasCaptura(ctx, ajustes, larguraFinal, alturaFinal)
  desenharMolduraCaptura(ctx, ajustes, larguraFinal, alturaFinal)

  const link = document.createElement('a')
  const limpo = nomeBase.replace(/\.[^/.]+$/, '').trim() || 'frame_video'
  link.download = `${limpo}_frame.png`
  link.href = canvas.toDataURL('image/png')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  return true
}
