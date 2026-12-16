import { api } from '@/config/api'
import type { SessaoEditorVideoServidor } from '@/features/editor-video/types'
import type { RespostaApi, RespostaPaginada } from '@/shared/types/api'
import { useAuthStore } from '@/stores'
import type {
  EstadoItemProjeto,
  ItemProjetoIniciado,
  ItemProjetoServidor,
  ProjetoMidiasDetalhe,
  ProjetoMidiasResumo,
  TipoItemProjeto,
} from './types'

const BASE = '/api/v1/editor-midias/projetos'

export interface IniciarItemPayload {
  uuid: string
  tipo: TipoItemProjeto
  nome: string
  tamanhoBytes: number
  tipoMime: string
  modificadoEmMs: number | null
}

function anexarTokenQuery(caminho: string): string {
  const token = useAuthStore.getState().token ?? localStorage.getItem('token')
  const base = api.defaults.baseURL ?? ''
  return `${base}${caminho}${token ? `?token=${encodeURIComponent(token)}` : ''}`
}

export async function listarProjetosMidias(): Promise<ProjetoMidiasResumo[]> {
  const { data } = await api.get<RespostaPaginada<ProjetoMidiasResumo>>(BASE, {
    params: { limite: 100 },
  })
  return data.data
}

export async function criarProjetoMidias(titulo: string): Promise<ProjetoMidiasDetalhe> {
  const { data } = await api.post<RespostaApi<ProjetoMidiasDetalhe>>(BASE, { titulo })
  return data.data
}

export async function detalharProjetoMidias(uuid: string): Promise<ProjetoMidiasDetalhe> {
  const { data } = await api.get<RespostaApi<ProjetoMidiasDetalhe>>(`${BASE}/${uuid}`)
  return data.data
}

export async function renomearProjetoMidias(
  uuid: string,
  titulo: string
): Promise<ProjetoMidiasResumo> {
  const { data } = await api.patch<RespostaApi<ProjetoMidiasResumo>>(`${BASE}/${uuid}/titulo`, {
    titulo,
  })
  return data.data
}

export async function apagarProjetoMidias(uuid: string): Promise<void> {
  await api.delete(`${BASE}/${uuid}`)
}

export async function salvarEstadoProjetoMidias(
  uuid: string,
  itens: Record<string, EstadoItemProjeto>
): Promise<void> {
  await api.put(`${BASE}/${uuid}/estado`, { itens })
}

export async function iniciarItemProjeto(
  uuid: string,
  payload: IniciarItemPayload,
  signal?: AbortSignal
): Promise<ItemProjetoIniciado> {
  const { data } = await api.post<RespostaApi<ItemProjetoIniciado>>(
    `${BASE}/${uuid}/itens`,
    payload,
    {
      signal,
    }
  )
  return data.data
}

export async function enviarParteItemProjeto(
  uuid: string,
  itemUuid: string,
  indice: number,
  parte: Blob,
  signal: AbortSignal
): Promise<void> {
  await api.put(`${BASE}/${uuid}/itens/${itemUuid}/partes/${indice}`, parte, {
    headers: { 'Content-Type': 'application/octet-stream' },
    timeout: 0,
    signal,
  })
}

export async function concluirItemProjeto(
  uuid: string,
  itemUuid: string,
  duracaoSegundos: number | null,
  signal?: AbortSignal
): Promise<ItemProjetoServidor> {
  const { data } = await api.post<RespostaApi<ItemProjetoServidor>>(
    `${BASE}/${uuid}/itens/${itemUuid}/concluir`,
    { duracaoSegundos },
    { signal }
  )
  return data.data
}

export async function removerItemProjeto(uuid: string, itemUuid: string): Promise<void> {
  await api.delete(`${BASE}/${uuid}/itens/${itemUuid}`)
}

function formularioDeArquivo(arquivo: Blob, nome: string): FormData {
  const formulario = new FormData()
  formulario.append('arquivo', arquivo, nome)
  return formulario
}

export async function enviarImagemEditadaProjeto(
  uuid: string,
  itemUuid: string,
  arquivo: File
): Promise<void> {
  await api.post(
    `${BASE}/${uuid}/itens/${itemUuid}/editado`,
    formularioDeArquivo(arquivo, arquivo.name),
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 0,
    }
  )
}

export async function removerImagemEditadaProjeto(uuid: string, itemUuid: string): Promise<void> {
  await api.delete(`${BASE}/${uuid}/itens/${itemUuid}/editado`)
}

export async function enviarMiniaturaItemProjeto(
  uuid: string,
  itemUuid: string,
  miniatura: Blob
): Promise<void> {
  await api.post(
    `${BASE}/${uuid}/itens/${itemUuid}/miniatura`,
    formularioDeArquivo(miniatura, 'miniatura.jpg'),
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  )
}

export async function baixarArquivoItemProjeto(
  uuid: string,
  itemUuid: string,
  versao: 'original' | 'atual',
  signal?: AbortSignal
): Promise<Blob> {
  const { data } = await api.get<Blob>(`${BASE}/${uuid}/itens/${itemUuid}/arquivo`, {
    params: versao === 'original' ? { versao } : undefined,
    responseType: 'blob',
    timeout: 0,
    signal,
  })
  return data
}

export async function baixarMiniaturaItemProjeto(uuid: string, itemUuid: string): Promise<Blob> {
  const { data } = await api.get<Blob>(`${BASE}/${uuid}/itens/${itemUuid}/miniatura`, {
    responseType: 'blob',
  })
  return data
}

export function montarUrlArquivoItemProjeto(uuid: string, itemUuid: string): string {
  return anexarTokenQuery(`${BASE}/${uuid}/itens/${itemUuid}/arquivo`)
}

export function montarUrlMiniaturaItemProjeto(uuid: string, itemUuid: string): string {
  return anexarTokenQuery(`${BASE}/${uuid}/itens/${itemUuid}/miniatura`)
}

export async function iniciarSessaoVideoDeItemProjeto(
  projetoUuid: string,
  itemUuid: string,
  signal?: AbortSignal
): Promise<SessaoEditorVideoServidor> {
  const { data } = await api.post<RespostaApi<SessaoEditorVideoServidor>>(
    '/api/v1/editor-video/sessoes/projeto-midias',
    { projetoUuid, itemUuid },
    { signal }
  )
  return data.data
}
