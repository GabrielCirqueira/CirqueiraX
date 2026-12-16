import type { AjustesImagem, FotoLote } from '@/features/editor-imagem/types'
import type { EstadoItemProjeto, VideoLote } from '../types'

const cacheAjustes = new WeakMap<object, string>()

export function serializarAjustes(ajustes: AjustesImagem | VideoLote['ajustes']): string {
  const guardado = cacheAjustes.get(ajustes)
  if (guardado !== undefined) return guardado
  const texto = JSON.stringify(ajustes)
  cacheAjustes.set(ajustes, texto)
  return texto
}

export function estadoDaFoto(foto: FotoLote): EstadoItemProjeto {
  return { ajustes: foto.ajustes, dataCaptura: foto.dataCaptura, fonteData: foto.fonteData }
}

export function estadoDoVideo(video: VideoLote): EstadoItemProjeto {
  return {
    ajustes: video.ajustes,
    dataCaptura: video.dataCaptura,
    inicioSegundos: video.inicioSegundos,
    fimSegundos: video.fimSegundos,
    duracaoSegundos: video.duracaoSegundos,
  }
}

export function assinaturaDaFoto(foto: FotoLote): string {
  return [
    foto.id,
    foto.situacao,
    foto.arquivo.size,
    foto.arquivo.lastModified,
    foto.arquivoOriginal ? 1 : 0,
    foto.miniaturaBase ? 1 : 0,
    serializarAjustes(foto.ajustes),
    foto.dataCaptura,
    foto.fonteData,
  ].join(':')
}

export function assinaturaDoVideo(video: VideoLote): string {
  return [
    video.id,
    video.situacao,
    video.miniatura ? 1 : 0,
    serializarAjustes(video.ajustes),
    video.dataCaptura,
    video.inicioSegundos,
    video.fimSegundos,
    video.duracaoSegundos,
  ].join(':')
}

export function tipoMimeDoArquivo(arquivo: File, padrao: string): string {
  return arquivo.type || padrao
}
