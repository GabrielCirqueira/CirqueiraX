import { api } from '@/config/api'
import type { MediaItem } from '@/features/downloads-video/types'
import type { RespostaApi, RespostaPaginada } from '@/shared/types/api'
import type { AjustesVideo, ModoExportacaoVideo, SessaoEditorVideoServidor } from './types'

export interface IniciarEnvioVideoInput {
  nome: string
  tamanhoBytes: number
  tipoMime: string
  modificadoEmMs: number | null
}

export interface ExportarVideoPayload {
  modo: ModoExportacaoVideo
  nomeBase: string
  categoriaId: string | null
  dataCaptura: string | null
  intervaloMinutosClipes: number
  trechos: Array<{
    inicioSegundos: number
    fimSegundos: number
    nomeArquivo: string | null
    dataCaptura: string | null
  }>
  ajustes: AjustesVideo
}

export async function iniciarSessaoEnvioVideo(
  input: IniciarEnvioVideoInput,
  signal?: AbortSignal
): Promise<SessaoEditorVideoServidor> {
  const { data } = await api.post<RespostaApi<SessaoEditorVideoServidor>>(
    '/api/v1/editor-video/sessoes/envio',
    input,
    { signal }
  )
  return data.data
}

export async function iniciarSessaoDeMidiaVideo(
  mediaItemUuid: string
): Promise<SessaoEditorVideoServidor> {
  const { data } = await api.post<RespostaApi<SessaoEditorVideoServidor>>(
    '/api/v1/editor-video/sessoes/midia',
    { mediaItemUuid }
  )
  return data.data
}

export async function enviarParteVideo(
  sessaoId: string,
  indice: number,
  parte: Blob,
  signal: AbortSignal,
  onProgresso: (bytesEnviados: number) => void
): Promise<void> {
  await api.put(`/api/v1/editor-video/sessoes/${sessaoId}/partes/${indice}`, parte, {
    headers: { 'Content-Type': 'application/octet-stream' },
    timeout: 300_000,
    signal,
    onUploadProgress: (evento) => onProgresso(evento.loaded),
  })
}

export async function concluirEnvioVideo(
  sessaoId: string,
  signal?: AbortSignal
): Promise<SessaoEditorVideoServidor> {
  const { data } = await api.post<RespostaApi<SessaoEditorVideoServidor>>(
    `/api/v1/editor-video/sessoes/${sessaoId}/concluir-envio`,
    {},
    { signal, timeout: 120_000 }
  )
  return data.data
}

export async function solicitarExportacaoVideo(
  sessaoId: string,
  payload: ExportarVideoPayload
): Promise<SessaoEditorVideoServidor> {
  const { data } = await api.post<RespostaApi<SessaoEditorVideoServidor>>(
    `/api/v1/editor-video/sessoes/${sessaoId}/exportar`,
    payload
  )
  return data.data
}

export async function consultarSessaoVideo(
  sessaoId: string,
  signal?: AbortSignal
): Promise<SessaoEditorVideoServidor> {
  const { data } = await api.get<RespostaApi<SessaoEditorVideoServidor>>(
    `/api/v1/editor-video/sessoes/${sessaoId}`,
    { signal }
  )
  return data.data
}

export async function cancelarSessaoVideo(sessaoId: string): Promise<void> {
  await api.delete(`/api/v1/editor-video/sessoes/${sessaoId}`)
}

export async function detalharMidiaVideo(uuid: string): Promise<MediaItem> {
  const { data } = await api.get<RespostaApi<MediaItem>>(`/api/v1/media-itens/${uuid}`)
  return data.data
}

export async function listarVideosBiblioteca(busca: string): Promise<MediaItem[]> {
  const { data } = await api.get<RespostaPaginada<MediaItem>>('/api/v1/media-itens', {
    params: {
      tipo: 'video',
      limite: 24,
      pagina: 1,
      busca: busca.trim() || undefined,
    },
  })
  return data.data
}

export function montarUrlStreamVideo(uuid: string): string {
  const token = localStorage.getItem('token')
  const base = api.defaults.baseURL ?? ''
  return `${base}/api/v1/media-itens/${uuid}/stream${token ? `?token=${encodeURIComponent(token)}` : ''}`
}

export function montarUrlDownloadVideo(uuid: string): string {
  const token = localStorage.getItem('token')
  const base = api.defaults.baseURL ?? ''
  return `${base}/api/v1/media-itens/${uuid}/download${token ? `?token=${encodeURIComponent(token)}` : ''}`
}

export function montarUrlThumbnailVideo(uuid: string): string {
  const token = localStorage.getItem('token')
  const base = api.defaults.baseURL ?? ''
  return `${base}/api/v1/media-itens/${uuid}/thumbnail${token ? `?token=${encodeURIComponent(token)}` : ''}`
}
