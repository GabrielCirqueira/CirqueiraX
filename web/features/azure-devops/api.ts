import { api } from '@/config/api'
import type { RespostaApi } from '@/shared/types/api'
import {
  type ArvoreAzureDevops,
  ArvoreAzureDevopsSchema,
  type ConectarAzureDevopsPayload,
  type StatusAzureDevops,
  StatusAzureDevopsSchema,
} from './types'

const URL_AZURE_DEVOPS = '/api/v1/azure-devops'

export async function obterStatusAzureDevops(): Promise<StatusAzureDevops> {
  const { data } = await api.get<RespostaApi<unknown>>(`${URL_AZURE_DEVOPS}/status`)
  return StatusAzureDevopsSchema.parse(data.data)
}

export async function conectarAzureDevops(
  payload: ConectarAzureDevopsPayload
): Promise<StatusAzureDevops> {
  const { data } = await api.post<RespostaApi<unknown>>(`${URL_AZURE_DEVOPS}/conectar`, payload)
  return StatusAzureDevopsSchema.parse(data.data)
}

export async function desconectarAzureDevops(): Promise<void> {
  await api.post(`${URL_AZURE_DEVOPS}/desconectar`)
}

export async function explorarItemAzureDevops(referencia: string): Promise<ArvoreAzureDevops> {
  const { data } = await api.post<RespostaApi<unknown>>(`${URL_AZURE_DEVOPS}/explorar`, {
    referencia,
  })
  return ArvoreAzureDevopsSchema.parse(data.data)
}
