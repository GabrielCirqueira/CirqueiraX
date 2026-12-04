import { detectarDataCaptura } from '@/features/upload-manual/utils/dataCaptura'
import type { AjustesImagem, FonteDataFotoLote, FotoLote } from '../types'
import { AJUSTES_PADRAO_IMAGEM, temAjustesAtivos } from './ajustesImagem'
import { QUALIDADE_JPG, TIPO_IMAGEM_EXPORTADA, TIPO_IMAGEM_JPG } from './constantesEditor'
import { gravarDataExifJpeg, lerDataExifJpeg } from './exifData'
import { desenharFotoAjustada, liberarCanvas } from './processamentoImagem'

export const LIMITE_FOTOS_LOTE = 1000
export const LADO_MINIATURA_LOTE = 360
export const LADO_PREVIA_LOTE = 1800
const QUALIDADE_MINIATURA = 0.82
const COR_FUNDO_JPG = '#FFFFFF'
const ESPERA_REVOGAR_URL_MS = 60_000

const MIME_POR_EXTENSAO: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  jfif: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  bmp: 'image/bmp',
  avif: 'image/avif',
  heic: 'image/heic',
  heif: 'image/heif',
}

const MIMES_FOTO = new Set(Object.values(MIME_POR_EXTENSAO))
const MIMES_COM_TRANSPARENCIA = new Set(['image/png'])

export type FormatoSaidaLote = 'jpg' | 'png'

function extensao(nome: string): string {
  return nome.split('.').pop()?.toLowerCase() ?? ''
}

export function mimeDaFoto(arquivo: File): string | null {
  if (MIMES_FOTO.has(arquivo.type)) return arquivo.type
  return MIME_POR_EXTENSAO[extensao(arquivo.name)] ?? null
}

export function separarFotos(arquivos: File[]): { fotos: File[]; ignorados: number } {
  const fotos = arquivos.filter((arquivo) => mimeDaFoto(arquivo) !== null)
  return { fotos, ignorados: arquivos.length - fotos.length }
}

export function criarFotoLote(arquivo: File): FotoLote {
  const { data, fonte } = detectarDataCaptura(arquivo)
  const fonteData: FonteDataFotoLote = fonte === 'nome' ? 'nome' : 'arquivo'
  return {
    id: crypto.randomUUID(),
    arquivo,
    nome: arquivo.name,
    tipoMime: mimeDaFoto(arquivo) ?? TIPO_IMAGEM_JPG,
    largura: 0,
    altura: 0,
    miniaturaBase: null,
    miniaturaBaseUrl: null,
    miniaturaUrl: null,
    ajustes: AJUSTES_PADRAO_IMAGEM,
    dataCaptura: data,
    fonteData,
    dataOriginal: data,
    fonteDataOriginal: fonteData,
    situacao: 'carregando',
    erro: null,
  }
}

function canvasParaBlob(
  canvas: HTMLCanvasElement,
  tipo: string,
  qualidade?: number
): Promise<Blob> {
  return new Promise((resolver, rejeitar) => {
    canvas.toBlob(
      (blob) => (blob ? resolver(blob) : rejeitar(new Error('Não foi possível gerar a imagem.'))),
      tipo,
      qualidade
    )
  })
}

async function decodificar(arquivo: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(arquivo, { imageOrientation: 'from-image' })
  } catch {
    throw new Error('O navegador não consegue abrir este formato (HEIC só abre no Safari).')
  }
}

export interface FotoPreparada {
  largura: number
  altura: number
  miniaturaBase: Blob
  dataExif: string | null
}

export async function prepararFotoLote(foto: FotoLote): Promise<FotoPreparada> {
  const [bitmap, dataExif] = await Promise.all([
    decodificar(foto.arquivo),
    foto.tipoMime === TIPO_IMAGEM_JPG ? lerDataExifJpeg(foto.arquivo).catch(() => null) : null,
  ])
  try {
    const canvas = desenharFotoAjustada(
      { fonte: bitmap, largura: bitmap.width, altura: bitmap.height },
      AJUSTES_PADRAO_IMAGEM,
      { ladoMaximo: LADO_MINIATURA_LOTE }
    )
    const miniaturaBase = await canvasParaBlob(canvas, TIPO_IMAGEM_JPG, QUALIDADE_MINIATURA)
    liberarCanvas(canvas)
    return { largura: bitmap.width, altura: bitmap.height, miniaturaBase, dataExif }
  } finally {
    bitmap.close()
  }
}

export async function gerarMiniaturaAjustada(
  miniaturaBase: Blob,
  ajustes: AjustesImagem
): Promise<Blob> {
  if (!temAjustesAtivos(ajustes)) return miniaturaBase
  const bitmap = await createImageBitmap(miniaturaBase)
  try {
    const canvas = desenharFotoAjustada(
      { fonte: bitmap, largura: bitmap.width, altura: bitmap.height },
      ajustes
    )
    const blob = await canvasParaBlob(canvas, TIPO_IMAGEM_JPG, QUALIDADE_MINIATURA)
    liberarCanvas(canvas)
    return blob
  } finally {
    bitmap.close()
  }
}

export async function carregarPreviaFoto(
  arquivo: File
): Promise<{ bitmap: ImageBitmap; largura: number; altura: number }> {
  const original = await decodificar(arquivo)
  const escala = Math.min(1, LADO_PREVIA_LOTE / Math.max(original.width, original.height, 1))
  if (escala === 1) return { bitmap: original, largura: original.width, altura: original.height }
  const largura = Math.round(original.width * escala)
  const altura = Math.round(original.height * escala)
  const reduzida = await createImageBitmap(original, {
    resizeWidth: largura,
    resizeHeight: altura,
    resizeQuality: 'high',
  })
  original.close()
  return { bitmap: reduzida, largura, altura }
}

export function formatoSaida(foto: FotoLote): FormatoSaidaLote {
  return MIMES_COM_TRANSPARENCIA.has(foto.tipoMime) ? 'png' : 'jpg'
}

export function nomeSaida(foto: FotoLote): string {
  const base = foto.nome.replace(/\.[^.]+$/, '') || 'foto'
  return `${base}.${formatoSaida(foto)}`
}

function podeUsarOriginal(foto: FotoLote): boolean {
  return (
    !temAjustesAtivos(foto.ajustes) &&
    foto.dataCaptura === foto.dataOriginal &&
    (foto.tipoMime === TIPO_IMAGEM_JPG || foto.tipoMime === TIPO_IMAGEM_EXPORTADA)
  )
}

/**
 * Gera o arquivo final em tamanho real. Sem ajustes e com a data de origem, devolve o próprio
 * arquivo (mantém qualidade e todos os metadados da câmera). JPEG sai com a data no EXIF.
 */
export async function gerarArquivoFinal(foto: FotoLote): Promise<Blob> {
  if (podeUsarOriginal(foto)) return foto.arquivo
  const formato = formatoSaida(foto)
  const bitmap = await decodificar(foto.arquivo)
  try {
    const canvas = desenharFotoAjustada(
      { fonte: bitmap, largura: bitmap.width, altura: bitmap.height },
      foto.ajustes,
      { corFundo: formato === 'jpg' ? COR_FUNDO_JPG : null }
    )
    const blob = await canvasParaBlob(
      canvas,
      formato === 'jpg' ? TIPO_IMAGEM_JPG : TIPO_IMAGEM_EXPORTADA,
      QUALIDADE_JPG
    )
    liberarCanvas(canvas)
    return formato === 'jpg' ? gravarDataExifJpeg(blob, foto.dataCaptura) : blob
  } finally {
    bitmap.close()
  }
}

export function nomesUnicos(nomes: string[]): string[] {
  const usados = new Map<string, number>()
  return nomes.map((nome) => {
    const chave = nome.toLowerCase()
    const vezes = usados.get(chave) ?? 0
    usados.set(chave, vezes + 1)
    if (vezes === 0) return nome
    return nome.replace(/(\.[^.]+)?$/, (ext) => ` (${vezes + 1})${ext}`)
  })
}

export function baixarBlob(conteudo: Blob, nomeArquivo: string) {
  const url = URL.createObjectURL(conteudo)
  const link = document.createElement('a')
  link.href = url
  link.download = nomeArquivo
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), ESPERA_REVOGAR_URL_MS)
}

export function rotuloFonteData(fonte: FonteDataFotoLote): string {
  const rotulos: Record<FonteDataFotoLote, string> = {
    exif: 'data da câmera (EXIF)',
    nome: 'data no nome do arquivo',
    arquivo: 'data de modificação do arquivo',
    manual: 'data escolhida por você',
  }
  return rotulos[fonte]
}
