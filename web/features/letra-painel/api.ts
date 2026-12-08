import { api } from '@/config/api'
import type { RespostaApi } from '@/shared/types/api'
import {
  type PreferenciasLetraPainel,
  PreferenciasLetraPainelSchema,
  type TokenLetraPainel,
  type TokenLetraPainelGerado,
  TokenLetraPainelGeradoSchema,
  TokenLetraPainelSchema,
} from './types'

const PREFIXO = '/api/v1/pronuncia/letra-painel'

export async function listarTokensLetraPainel(): Promise<TokenLetraPainel[]> {
  const { data } = await api.get<RespostaApi<unknown>>(`${PREFIXO}/tokens`)
  return TokenLetraPainelSchema.array().parse(data.data)
}

export async function gerarTokenLetraPainel(nomeAparelho: string): Promise<TokenLetraPainelGerado> {
  const { data } = await api.post<RespostaApi<unknown>>(`${PREFIXO}/tokens`, { nomeAparelho })
  return TokenLetraPainelGeradoSchema.parse(data.data)
}

export async function revogarTokenLetraPainel(uuid: string): Promise<void> {
  await api.delete(`${PREFIXO}/tokens/${uuid}`)
}

export async function obterPreferenciasLetraPainel(): Promise<PreferenciasLetraPainel> {
  const { data } = await api.get<RespostaApi<unknown>>(`${PREFIXO}/preferencias`)
  return PreferenciasLetraPainelSchema.parse(data.data)
}

export async function salvarPreferenciasLetraPainel(
  preferencias: Partial<PreferenciasLetraPainel>
): Promise<PreferenciasLetraPainel> {
  const { data } = await api.put<RespostaApi<unknown>>(`${PREFIXO}/preferencias`, { preferencias })
  return PreferenciasLetraPainelSchema.parse(data.data)
}
