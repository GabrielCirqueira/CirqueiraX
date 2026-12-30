import { EXTENSOES_VIDEO_ACEITAS } from './opcoes'

export function arquivoEhVideo(arquivo: File): boolean {
  if (arquivo.type.startsWith('video/')) return true
  const ponto = arquivo.name.lastIndexOf('.')
  if (ponto < 0) return false
  return EXTENSOES_VIDEO_ACEITAS.includes(arquivo.name.slice(ponto + 1).toLowerCase())
}
