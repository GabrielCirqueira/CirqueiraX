const ALTURA_MINIATURA = 240
const QUALIDADE_MINIATURA = 0.82
const ESPERA_MAXIMA_MS = 15000
const INSTANTE_MINIATURA_MAXIMO_S = 1

export interface InformacoesVideo {
  duracaoSegundos: number
  miniatura: Blob | null
}

function esperarEvento(video: HTMLVideoElement, evento: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const limite = window.setTimeout(
      () => reject(new Error('O navegador demorou demais para abrir o vídeo.')),
      ESPERA_MAXIMA_MS
    )
    video.addEventListener(
      evento,
      () => {
        window.clearTimeout(limite)
        resolve()
      },
      { once: true }
    )
    video.addEventListener(
      'error',
      () => {
        window.clearTimeout(limite)
        reject(new Error('Este navegador não consegue abrir este vídeo (formato ou codec).'))
      },
      { once: true }
    )
  })
}

function capturar(video: HTMLVideoElement): Promise<Blob | null> {
  const escala = ALTURA_MINIATURA / Math.max(video.videoHeight, 1)
  const canvas = document.createElement('canvas')
  canvas.height = ALTURA_MINIATURA
  canvas.width = Math.max(1, Math.round(video.videoWidth * escala))
  const contexto = canvas.getContext('2d')
  if (!contexto) return Promise.resolve(null)
  contexto.drawImage(video, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', QUALIDADE_MINIATURA))
}

export async function lerInformacoesVideo(url: string): Promise<InformacoesVideo> {
  const video = document.createElement('video')
  video.preload = 'metadata'
  video.muted = true
  video.playsInline = true
  video.src = url
  try {
    await esperarEvento(video, 'loadedmetadata')
    const duracaoSegundos = Number.isFinite(video.duration) ? video.duration : 0
    if (duracaoSegundos <= 0) throw new Error('Não foi possível ler a duração do vídeo.')
    const buscado = esperarEvento(video, 'seeked')
    video.currentTime = Math.min(INSTANTE_MINIATURA_MAXIMO_S, duracaoSegundos / 2)
    await buscado
    return { duracaoSegundos, miniatura: await capturar(video) }
  } finally {
    video.removeAttribute('src')
    video.load()
  }
}
