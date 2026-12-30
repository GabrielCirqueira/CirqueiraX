import { api } from '@/config/api'
import type { RespostaApi } from '@/shared/types/api'
import { useAuthStore } from '@/stores'
import type { EspecificacaoConversao, TarefaConversao } from './types'

const BASE = '/api/v1/conversor-video/tarefas'
const TIMEOUT_CONCLUIR_ENVIO_MS = 300_000

export interface IniciarEnvioConversaoInput {
  nome: string
  tamanhoBytes: number
  tipoMime: string
  modificadoEmMs: number | null
}

export async function listarTarefasConversao(): Promise<TarefaConversao[]> {
  const { data } = await api.get<RespostaApi<TarefaConversao[]>>(BASE)
  return data.data
}

export async function iniciarEnvioConversao(
  input: IniciarEnvioConversaoInput,
  signal?: AbortSignal
): Promise<TarefaConversao> {
  const { data } = await api.post<RespostaApi<TarefaConversao>>(`${BASE}/envio`, input, { signal })
  return data.data
}

export async function enviarParteConversao(
  tarefaId: string,
  indice: number,
  parte: Blob,
  signal: AbortSignal,
  aoProgredir: (bytesEnviados: number) => void
): Promise<void> {
  await api.put(`${BASE}/${tarefaId}/partes/${indice}`, parte, {
    headers: { 'Content-Type': 'application/octet-stream' },
    timeout: 0,
    signal,
    onUploadProgress: (evento) => aoProgredir(evento.loaded),
  })
}

export async function concluirEnvioConversao(
  tarefaId: string,
  signal?: AbortSignal
): Promise<TarefaConversao> {
  const { data } = await api.post<RespostaApi<TarefaConversao>>(
    `${BASE}/${tarefaId}/concluir-envio`,
    {},
    { signal, timeout: TIMEOUT_CONCLUIR_ENVIO_MS }
  )
  return data.data
}

export async function solicitarConversao(
  tarefaId: string,
  especificacao: EspecificacaoConversao
): Promise<TarefaConversao> {
  const { data } = await api.post<RespostaApi<TarefaConversao>>(
    `${BASE}/${tarefaId}/converter`,
    especificacao
  )
  return data.data
}

export async function removerTarefaConversao(tarefaId: string): Promise<void> {
  await api.delete(`${BASE}/${tarefaId}`)
}

export async function baixarSaidaConversao(tarefaId: string, nomeArquivo: string): Promise<void> {
  await api.get('/api/v1/auth/me')
  const token = useAuthStore.getState().token ?? localStorage.getItem('token')
  const base = api.defaults.baseURL ?? ''
  const link = document.createElement('a')
  link.href = `${base}${BASE}/${tarefaId}/download${token ? `?token=${encodeURIComponent(token)}` : ''}`
  link.download = nomeArquivo
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
