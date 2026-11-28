import type { MediaItem } from '@/features/downloads-video/types'

export interface TipoMidiaInfo {
  isVideo: boolean
  label: string
  colorPalette: string
}

const REGEX_VIDEO_EXTENSAO = /\.(mp4|mkv|webm|mov)$/i
const REGEX_VIDEO_NOME = /^(mp4|mkv|webm|mov)$/i

export function identificarTipoMidia(item: MediaItem): TipoMidiaInfo {
  const temDuracao = Boolean(item.metadata?.duracao)
  const temCaminhoVideo = Boolean(item.caminhoLocal?.match(REGEX_VIDEO_EXTENSAO))
  const temExtensaoVideo = Boolean(String(item.metadata?.extensao ?? '').match(REGEX_VIDEO_NOME))

  const isVideo = temDuracao || temCaminhoVideo || temExtensaoVideo

  return {
    isVideo,
    label: isVideo ? 'Vídeo' : 'Imagem',
    colorPalette: isVideo ? 'purple' : 'blue',
  }
}

export function extrairNomeExibicao(item: MediaItem): string {
  if (item.metadata?.nome_original && typeof item.metadata.nome_original === 'string') {
    return item.metadata.nome_original
  }

  if (item.caminhoLocal && typeof item.caminhoLocal === 'string') {
    const partes = item.caminhoLocal.split('/')
    const ultimo = partes[partes.length - 1]
    if (ultimo) return ultimo
  }

  return item.uuid
}

export function formatarTamanhoBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B'
  const k = 1024
  const tamanhos = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  const indiceSeguro = Math.min(i, tamanhos.length - 1)
  const valor = bytes / k ** indiceSeguro
  const unidade = tamanhos[indiceSeguro] ?? 'B'
  return `${valor.toFixed(1)} ${unidade}`
}

export function extrairHashCurto(hash: string, tamanho = 8): string {
  if (!hash) return ''
  return hash.substring(0, tamanho)
}

export const LIMITE_ARQUIVO_BYTES = 10 * 1024 ** 3

const MIME_POR_EXTENSAO: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  jfif: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  heic: 'image/heic',
  heif: 'image/heif',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  mkv: 'video/x-matroska',
  avi: 'video/x-msvideo',
  '3gp': 'video/3gpp',
}

const MIMES_ACEITOS = new Set(Object.values(MIME_POR_EXTENSAO).concat(['video/mkv']))

/**
 * O navegador às vezes não informa o tipo (HEIC, MKV no Windows). Nesses casos o tipo sai da extensão.
 */
export function mimeDoArquivo(arquivo: File): string {
  const extensao = arquivo.name.split('.').pop()?.toLowerCase() ?? ''
  if (MIMES_ACEITOS.has(arquivo.type)) return arquivo.type
  return MIME_POR_EXTENSAO[extensao] ?? arquivo.type
}

export function arquivoAceito(arquivo: File): boolean {
  return MIMES_ACEITOS.has(mimeDoArquivo(arquivo))
}

export function ehVideo(tipoMime: string): boolean {
  return tipoMime.startsWith('video/')
}

export function formatarDuracao(segundos: number): string {
  if (!Number.isFinite(segundos) || segundos <= 0) return '—'
  if (segundos < 60) return `${Math.ceil(segundos)} s`
  const minutos = Math.floor(segundos / 60)
  if (minutos < 60) return `${minutos} min ${Math.round(segundos % 60)} s`
  return `${Math.floor(minutos / 60)} h ${minutos % 60} min`
}

type EntradaArquivo = {
  isFile: boolean
  isDirectory: boolean
  file?: (sucesso: (arquivo: File) => void, falha: (erro: unknown) => void) => void
  createReader?: () => {
    readEntries: (
      sucesso: (entradas: EntradaArquivo[]) => void,
      falha: (erro: unknown) => void
    ) => void
  }
}

async function lerEntrada(entrada: EntradaArquivo): Promise<File[]> {
  if (entrada.isFile && entrada.file) {
    const lerArquivo = entrada.file.bind(entrada)
    return new Promise((resolve) =>
      lerArquivo(
        (arquivo) => resolve([arquivo]),
        () => resolve([])
      )
    )
  }
  if (!entrada.isDirectory || !entrada.createReader) return []

  const leitor = entrada.createReader()
  const arquivos: File[] = []
  for (;;) {
    const lote = await new Promise<EntradaArquivo[]>((resolve) =>
      leitor.readEntries(resolve, () => resolve([]))
    )
    if (lote.length === 0) return arquivos
    for (const filho of lote) {
      arquivos.push(...(await lerEntrada(filho)))
    }
  }
}

/**
 * Lê o que foi solto na área de envio, entrando em pastas (e subpastas) quando o navegador permite.
 */
export async function lerArquivosDoDrop(dados: DataTransfer): Promise<File[]> {
  const entradas = Array.from(dados.items ?? [])
    .map((item) => (item.webkitGetAsEntry?.() ?? null) as EntradaArquivo | null)
    .filter((entrada): entrada is EntradaArquivo => entrada !== null)

  if (entradas.length === 0) return Array.from(dados.files ?? [])

  const listas = await Promise.all(entradas.map(lerEntrada))
  return listas.flat()
}
