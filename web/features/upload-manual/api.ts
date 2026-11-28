import { api } from '@/config/api'
import type { MediaItem } from '@/features/downloads-video/types'
import type { RespostaApi } from '@/shared/types/api'
import type { EnvioServidor } from './types'

const BASE_ENVIOS = '/api/v1/media-itens/upload/envios'

export interface IniciarEnvioParams {
  nome: string
  tamanhoBytes: number
  tipoMime: string
  categoriaId: string | null
  modificadoEmMs?: number | null
  dataCaptura?: string | null
}

export async function iniciarEnvio(
  params: IniciarEnvioParams,
  signal?: AbortSignal
): Promise<EnvioServidor> {
  const { data } = await api.post<RespostaApi<EnvioServidor>>(BASE_ENVIOS, params, { signal })
  return data.data
}

export async function enviarParte(
  id: string,
  indice: number,
  parte: Blob,
  signal: AbortSignal,
  onProgresso: (bytes: number) => void
): Promise<void> {
  await api.put(`${BASE_ENVIOS}/${id}/partes/${indice}`, parte, {
    signal,
    headers: { 'Content-Type': 'application/octet-stream' },
    onUploadProgress: (evento) => onProgresso(evento.loaded),
  })
}

export async function concluirEnvio(id: string, signal?: AbortSignal): Promise<EnvioServidor> {
  const { data } = await api.post<RespostaApi<EnvioServidor>>(
    `${BASE_ENVIOS}/${id}/concluir`,
    null,
    { signal }
  )
  return data.data
}

export async function consultarEnvio(id: string, signal?: AbortSignal): Promise<EnvioServidor> {
  const { data } = await api.get<RespostaApi<EnvioServidor>>(`${BASE_ENVIOS}/${id}`, { signal })
  return data.data
}

export async function cancelarEnvio(id: string): Promise<void> {
  await api.delete(`${BASE_ENVIOS}/${id}`)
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
