import { api } from '@/config/api'
import type { MediaItem } from '@/features/downloads-video/types'
import type { RespostaApi, RespostaPaginada } from '@/shared/types/api'
import { useAuthStore } from '@/stores'
import type {
  AjustesVideo,
  DestinoExportacaoVideo,
  ModoExportacaoVideo,
  ProjetoEditorVideoDetalhe,
  ProjetoEditorVideoResumo,
  SessaoEditorVideoServidor,
} from './types'

export interface IniciarEnvioVideoInput {
  nome: string
  tamanhoBytes: number
  tipoMime: string
  modificadoEmMs: number | null
}

export interface ExportarVideoPayload {
  modo: ModoExportacaoVideo
  destino: DestinoExportacaoVideo
  projetoUuid: string | null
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

export interface SalvarProjetoVideoPayload {
  modo: ModoExportacaoVideo
  titulo: string
  projetoUuid: string | null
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

export interface RespostaAbrirProjetoVideo {
  sessao: SessaoEditorVideoServidor
  projeto: ProjetoEditorVideoDetalhe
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
    timeout: 0,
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

export async function salvarRascunhoProjetoVideo(
  sessaoId: string,
  payload: SalvarProjetoVideoPayload
): Promise<ProjetoEditorVideoDetalhe> {
  const { data } = await api.post<RespostaApi<ProjetoEditorVideoDetalhe>>(
    `/api/v1/editor-video/sessoes/${sessaoId}/salvar-projeto`,
    payload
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

export async function listarProjetosEditorVideo(
  busca: string
): Promise<ProjetoEditorVideoResumo[]> {
  const { data } = await api.get<RespostaApi<ProjetoEditorVideoResumo[]>>(
    '/api/v1/editor-video/projetos',
    {
      params: {
        busca: busca.trim() || undefined,
      },
    }
  )
  return data.data
}

export async function abrirProjetoEditorVideo(uuid: string): Promise<RespostaAbrirProjetoVideo> {
  const { data } = await api.post<RespostaApi<RespostaAbrirProjetoVideo>>(
    `/api/v1/editor-video/projetos/${uuid}/abrir`
  )
  return data.data
}

export async function renomearProjetoEditorVideo(
  uuid: string,
  titulo: string
): Promise<ProjetoEditorVideoResumo> {
  const { data } = await api.patch<RespostaApi<ProjetoEditorVideoResumo>>(
    `/api/v1/editor-video/projetos/${uuid}`,
    { titulo }
  )
  return data.data
}

export async function excluirProjetoEditorVideo(uuid: string): Promise<void> {
  await api.delete(`/api/v1/editor-video/projetos/${uuid}`)
}

export async function enviarSaidaProjetoParaBiblioteca(
  uuid: string,
  indice: number,
  payload: { categoriaId: string | null; dataCaptura: string | null }
): Promise<MediaItem> {
  const { data } = await api.post<RespostaApi<MediaItem>>(
    `/api/v1/editor-video/projetos/${uuid}/saidas/${indice}/enviar-biblioteca`,
    payload
  )
  return data.data
}

export async function detalharMidiaVideo(uuid: string): Promise<MediaItem> {
  const { data } = await api.get<RespostaApi<MediaItem>>(`/api/v1/media-itens/${uuid}`)
  return data.data
}

export async function listarVideosBiblioteca(busca: string): Promise<MediaItem[]> {
  const { data } = await api.get<RespostaPaginada<MediaItem>>('/api/v1/media-itens', {
    params: {
      tipo: 'video',
      limite: 36,
      pagina: 1,
      busca: busca.trim() || undefined,
    },
  })
  return data.data.filter((item) => {
    const metadata = item.metadata as Record<string, unknown> | undefined
    return typeof metadata?.editado_de_uuid !== 'string'
  })
}

function anexarTokenQuery(caminho: string): string {
  const token = useAuthStore.getState().token ?? localStorage.getItem('token')
  const base = api.defaults.baseURL ?? ''
  return `${base}${caminho}${token ? `?token=${encodeURIComponent(token)}` : ''}`
}

async function dispararDownloadAutenticado(caminho: string, nomeArquivo: string): Promise<void> {
  await api.get('/api/v1/auth/me')
  const link = document.createElement('a')
  link.href = anexarTokenQuery(caminho)
  link.download = nomeArquivo
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export async function baixarSaidaProjetoVideo(
  uuid: string,
  indice: number,
  nomeArquivo: string
): Promise<void> {
  await dispararDownloadAutenticado(
    `/api/v1/editor-video/projetos/${uuid}/saidas/${indice}/download`,
    nomeArquivo
  )
}

export async function baixarMidiaVideo(uuid: string, nomeArquivo: string): Promise<void> {
  await dispararDownloadAutenticado(`/api/v1/media-itens/${uuid}/download`, nomeArquivo)
}

export function montarUrlStreamVideo(uuid: string): string {
  return anexarTokenQuery(`/api/v1/media-itens/${uuid}/stream`)
}

export function montarUrlDownloadVideo(uuid: string): string {
  return anexarTokenQuery(`/api/v1/media-itens/${uuid}/download`)
}

export function montarUrlThumbnailVideo(uuid: string): string {
  return anexarTokenQuery(`/api/v1/media-itens/${uuid}/thumbnail`)
}

export function montarUrlPreviaCorSessao(sessaoId: string): string {
  return anexarTokenQuery(`/api/v1/editor-video/sessoes/${sessaoId}/previa-cor`)
}

export function montarUrlStreamOrigemProjeto(uuid: string): string {
  return anexarTokenQuery(`/api/v1/editor-video/projetos/${uuid}/stream-origem`)
}

export function montarUrlDownloadSaidaProjeto(uuid: string, indice: number): string {
  return anexarTokenQuery(`/api/v1/editor-video/projetos/${uuid}/saidas/${indice}/download`)
}

export function montarUrlMiniaturaProjetoVideo(uuid: string): string {
  return anexarTokenQuery(`/api/v1/editor-video/projetos/${uuid}/miniatura`)
}
