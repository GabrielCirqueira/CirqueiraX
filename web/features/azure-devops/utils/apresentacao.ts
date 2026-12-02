import axios from 'axios'
import type { CategoriaEstado } from '../types'

export interface EstiloTipo {
  escala: string
  sigla: string
}

const ESTILO_PADRAO: EstiloTipo = { escala: 'grey', sigla: '•' }

const ESTILOS_POR_TIPO: Record<string, EstiloTipo> = {
  epic: { escala: 'orange', sigla: 'E' },
  feature: { escala: 'purple', sigla: 'F' },
  'user story': { escala: 'blue', sigla: 'US' },
  'product backlog item': { escala: 'blue', sigla: 'PBI' },
  backlog: { escala: 'blue', sigla: 'B' },
  requirement: { escala: 'blue', sigla: 'R' },
  task: { escala: 'yellow', sigla: 'T' },
  bug: { escala: 'red', sigla: 'B' },
  issue: { escala: 'pink', sigla: 'I' },
  impediment: { escala: 'pink', sigla: 'I' },
  'test case': { escala: 'teal', sigla: 'TC' },
  'test plan': { escala: 'teal', sigla: 'TP' },
  'test suite': { escala: 'teal', sigla: 'TS' },
}

const ESTADOS_CONCLUIDOS = new Set([
  'done',
  'closed',
  'removed',
  'resolved',
  'completed',
  'cut',
  'concluído',
  'concluido',
  'fechado',
  'finalizado',
  'resolvido',
  'cancelado',
])

const ESTADOS_EM_ANDAMENTO = new Set([
  'active',
  'in progress',
  'committed',
  'doing',
  'in review',
  'code review',
  'testing',
  'em andamento',
  'ativo',
  'fazendo',
  'em teste',
  'em revisão',
])

export const ROTULOS_CATEGORIA: Record<CategoriaEstado, string> = {
  novo: 'A fazer',
  andamento: 'Em andamento',
  concluido: 'Concluído',
}

export const ESCALA_CATEGORIA: Record<CategoriaEstado, string> = {
  novo: 'grey',
  andamento: 'blue',
  concluido: 'green',
}

export function estiloDoTipo(tipo: string): EstiloTipo {
  return ESTILOS_POR_TIPO[tipo.toLowerCase()] ?? ESTILO_PADRAO
}

export function categoriaDoEstado(estado: string): CategoriaEstado {
  const normalizado = estado.toLowerCase()
  if (ESTADOS_CONCLUIDOS.has(normalizado)) return 'concluido'
  if (ESTADOS_EM_ANDAMENTO.has(normalizado)) return 'andamento'
  return 'novo'
}

export function formatarHoras(valor: number): string {
  return `${valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} h`
}

export function formatarPontos(valor: number): string {
  return valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
}

export function extrairMensagemErroApi(erro: unknown, padrao: string): string {
  if (axios.isAxiosError(erro)) {
    const corpo = erro.response?.data as { error?: string; message?: string } | undefined
    return corpo?.error || corpo?.message || padrao
  }
  return padrao
}

const URL_TOKENS = 'https://dev.azure.com/%ORG%/_usersSettings/tokens'

export function urlTokensAzureDevops(organizacao: string): string | null {
  const nome = organizacao
    .trim()
    .replace(/^https?:\/\/dev\.azure\.com\//i, '')
    .split('/')[0]
  if (!nome) return null
  return URL_TOKENS.replace('%ORG%', encodeURIComponent(nome))
}
