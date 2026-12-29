import { api } from '@/config/api'
import type { RespostaApi, RespostaPaginada } from '@/shared/types/api'
import type {
  ApagarLoteInput,
  ApagarLoteResposta,
  AtualizarMetadataInput,
  CategoriaOpcao,
  CategorizarLoteInput,
  DistribuirHorariosLoteInput,
  FiltrosMediaItem,
  MediaItem,
  PedidoDownloadInput,
  PedidoDownloadResposta,
  RebaixarLoteInput,
  RemoverCategoriaLoteInput,
} from './types'

export async function listarMediaItens(
  filtros: FiltrosMediaItem = {}
): Promise<RespostaPaginada<MediaItem>> {
  const { data } = await api.get<RespostaPaginada<MediaItem>>('/api/v1/media-itens', {
    params: filtros,
  })
  return data
}

export async function detalharMediaItem(uuid: string): Promise<MediaItem> {
  const { data } = await api.get<RespostaApi<MediaItem>>(`/api/v1/media-itens/${uuid}`)
  return data.data
}

export async function criarPedidoDownload(
  input: PedidoDownloadInput
): Promise<PedidoDownloadResposta> {
  const { data } = await api.post<RespostaApi<PedidoDownloadResposta>>('/api/v1/downloads', input)
  return data.data
}

export async function consultarPedidoDownload(id: string): Promise<PedidoDownloadResposta> {
  const { data } = await api.get<RespostaApi<PedidoDownloadResposta>>(`/api/v1/downloads/${id}`)
  return data.data
}

export async function categorizarLote(input: CategorizarLoteInput): Promise<MediaItem[]> {
  const { data } = await api.post<RespostaApi<MediaItem[]>>(
    '/api/v1/media-itens/lote/categorizar',
    input
  )
  return data.data
}

export async function removerCategoriaLote(input: RemoverCategoriaLoteInput): Promise<MediaItem[]> {
  const { data } = await api.post<RespostaApi<MediaItem[]>>(
    '/api/v1/media-itens/lote/remover-categoria',
    input
  )
  return data.data
}

export async function rebaixarLote(input: RebaixarLoteInput): Promise<MediaItem[]> {
  const { data } = await api.post<RespostaApi<MediaItem[]>>(
    '/api/v1/media-itens/lote/rebaixar',
    input,
    { timeout: 300_000 }
  )
  return data.data
}

export async function rebaixarIndividual(uuid: string): Promise<MediaItem> {
  const { data } = await api.post<RespostaApi<MediaItem>>(
    `/api/v1/media-itens/${uuid}/rebaixar`,
    {},
    { timeout: 300_000 }
  )
  return data.data
}

export async function apagarLote(input: ApagarLoteInput): Promise<ApagarLoteResposta> {
  const { data } = await api.post<RespostaApi<ApagarLoteResposta>>(
    '/api/v1/media-itens/lote/apagar',
    input
  )
  return data.data
}

export async function atualizarMetadata(
  uuid: string,
  input: AtualizarMetadataInput
): Promise<MediaItem> {
  const { data } = await api.patch<RespostaApi<MediaItem>>(`/api/v1/media-itens/${uuid}`, input)
  return data.data
}

export async function distribuirHorariosLote(
  input: DistribuirHorariosLoteInput
): Promise<MediaItem[]> {
  const { data } = await api.post<RespostaApi<MediaItem[]>>(
    '/api/v1/media-itens/lote/distribuir-horarios',
    input
  )
  return data.data
}

export async function classificarCategoriaIndividual(
  uuid: string,
  categoriaId: string
): Promise<MediaItem> {
  const { data } = await api.patch<RespostaApi<MediaItem>>(
    `/api/v1/media-itens/${uuid}/categoria`,
    {
      categoriaId,
    }
  )
  return data.data
}

export async function retentarMediaItem(uuid: string): Promise<MediaItem> {
  const { data } = await api.post<RespostaApi<MediaItem>>(`/api/v1/media-itens/${uuid}/retentar`)
  return data.data
}

export async function retentarTodos(): Promise<MediaItem[]> {
  const { data } = await api.post<RespostaApi<MediaItem[]>>('/api/v1/media-itens/retentar')
  return data.data
}

export async function listarCategorias(): Promise<CategoriaOpcao[]> {
  const { data } = await api.get<RespostaPaginada<CategoriaOpcao>>('/api/v1/categorias', {
    params: { limite: 100 },
  })
  return data.data
}

export function obterUrlStreamMediaItem(uuid: string): string {
  const token = localStorage.getItem('token') || ''
  const baseUrl = `/api/v1/media-itens/${uuid}/stream`
  return token ? `${baseUrl}?token=${encodeURIComponent(token)}` : baseUrl
}

export function obterUrlThumbnailMediaItem(uuid: string): string {
  const token = localStorage.getItem('token') || ''
  const baseUrl = `/api/v1/media-itens/${uuid}/thumbnail`
  return token ? `${baseUrl}?token=${encodeURIComponent(token)}` : baseUrl
}

export async function baixarArquivoMidia(
  uuid: string,
  nomeArquivo?: string,
  extensaoPadrao?: string
): Promise<void> {
  const response = await api.get(`/api/v1/media-itens/${uuid}/download`, {
    responseType: 'blob',
  })
  const blob = new Blob([response.data], {
    type: response.headers['content-type'] || 'application/octet-stream',
  })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url

  const ext = (extensaoPadrao || 'mp4').toLowerCase().replace(/^\./, '')
  if (nomeArquivo) {
    const jaTemExtensao = /\.[a-z0-9]{2,5}$/i.test(nomeArquivo)
    link.download = jaTemExtensao ? nomeArquivo : `${nomeArquivo}.${ext}`
  } else {
    link.download = `midia_${uuid}.${ext}`
  }

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

export async function forcarSincronizacaoGoogleFotos(
  uuid: string,
  categoriaId?: string
): Promise<MediaItem> {
  const { data } = await api.post<RespostaApi<MediaItem>>(
    `/api/v1/media-itens/${uuid}/forcar-google-fotos`,
    categoriaId ? { categoriaId } : {}
  )
  return data.data
}

export interface SituacaoCookiesRede {
  plataforma: 'youtube' | 'instagram' | 'facebook' | 'tiktok' | 'x'
  nome: string
  configurado: boolean
  logado: boolean
  quantidade: number
  atualizadoEm: string | null
  expiraEm: string | null
  diasParaExpirar: number | null
}

export async function listarCookiesRedes(): Promise<SituacaoCookiesRede[]> {
  const { data } = await api.get<RespostaApi<SituacaoCookiesRede[]>>('/api/v1/downloads/cookies')
  return data.data
}

export async function salvarCookiesRede(
  plataforma: string,
  conteudo: string
): Promise<SituacaoCookiesRede> {
  const { data } = await api.put<RespostaApi<SituacaoCookiesRede>>(
    `/api/v1/downloads/cookies/${plataforma}`,
    { conteudo }
  )
  return data.data
}

export async function removerCookiesRede(plataforma: string): Promise<void> {
  await api.delete(`/api/v1/downloads/cookies/${plataforma}`)
}

export interface PedidoZip {
  id: string
  quantidade: number
  tamanhoBytes: number
  ignorados: number
}

/**
 * Prepara o .zip no servidor e entrega o download ao navegador pelo link com token,
 * para arquivos grandes não passarem pela memória da aba.
 */
export async function baixarVariosEmZip(uuids: string[]): Promise<PedidoZip> {
  const { data } = await api.post<RespostaApi<PedidoZip>>('/api/v1/media-itens/zip', { uuids })
  const pedido = data.data
  const token = localStorage.getItem('token')
  const link = document.createElement('a')
  link.href = `${api.defaults.baseURL ?? ''}/api/v1/media-itens/zip/${pedido.id}${token ? `?token=${encodeURIComponent(token)}` : ''}`
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  return pedido
}
