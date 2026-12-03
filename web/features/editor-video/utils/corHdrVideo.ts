const TRANSFERENCIAS_HDR = new Set(['pq', 'hlg'])

/**
 * Descobre se o quadro atual do vídeo é HDR (PQ ou HLG) pelo espaço de cor que o navegador
 * entrega. Só funciona onde existe WebCodecs; nos outros navegadores devolve false.
 */
export function detectarVideoHdr(video: HTMLVideoElement): boolean {
  if (typeof VideoFrame === 'undefined' || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
    return false
  }
  try {
    const quadro = new VideoFrame(video)
    const transferencia = String(quadro.colorSpace?.transfer ?? '')
    quadro.close()
    return TRANSFERENCIAS_HDR.has(transferencia)
  } catch {
    return false
  }
}
