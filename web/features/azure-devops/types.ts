import { z } from 'zod'

export const StatusAzureDevopsSchema = z.object({
  conectada: z.boolean(),
  organizacao: z.string().nullable(),
  nomeUsuario: z.string().nullable(),
  conectadoEm: z.string().nullable(),
  ultimaBuscaEm: z.string().nullable(),
  totalBuscas: z.number(),
})

export type StatusAzureDevops = z.infer<typeof StatusAzureDevopsSchema>

export const ItemAzureDevopsSchema = z.object({
  id: z.number(),
  pai: z.number().nullable(),
  nivel: z.number(),
  totalFilhos: z.number(),
  tipo: z.string(),
  titulo: z.string(),
  estado: z.string(),
  responsavel: z.object({ nome: z.string(), email: z.string().nullable() }).nullable(),
  projeto: z.string().nullable(),
  link: z.string(),
  descricao: z.string().nullable(),
  criteriosAceite: z.string().nullable(),
  sprint: z.string().nullable(),
  sprintCaminho: z.string().nullable(),
  area: z.string().nullable(),
  tags: z.array(z.string()),
  prioridade: z.number().nullable(),
  esforco: z.number().nullable(),
  trabalhoRestante: z.number().nullable(),
  criadoEm: z.string().nullable(),
  alteradoEm: z.string().nullable(),
  fechadoEm: z.string().nullable(),
})

export type ItemAzureDevops = z.infer<typeof ItemAzureDevopsSchema>

export const ArvoreAzureDevopsSchema = z.object({
  raiz: z.number(),
  organizacao: z.string(),
  itens: z.array(ItemAzureDevopsSchema),
  totalEncontrado: z.number(),
  truncado: z.boolean(),
  buscadoEm: z.string(),
})

export type ArvoreAzureDevops = z.infer<typeof ArvoreAzureDevopsSchema>

export interface ConectarAzureDevopsPayload {
  organizacao: string
  token: string
}

export type ModoVisualizacao = 'arvore' | 'lista'

export type CategoriaEstado = 'novo' | 'andamento' | 'concluido'

export interface FiltrosAzureDevops {
  texto: string
  tipos: string[]
  estados: string[]
  responsaveis: string[]
  sprints: string[]
  tags: string[]
  somenteAbertos: boolean
}

export interface OpcaoFiltro {
  valor: string
  total: number
}

export interface OpcoesFiltroAzureDevops {
  tipos: OpcaoFiltro[]
  estados: OpcaoFiltro[]
  responsaveis: OpcaoFiltro[]
  sprints: OpcaoFiltro[]
  tags: OpcaoFiltro[]
}

export interface LinhaArvoreVisivel {
  item: ItemAzureDevops
  nivel: number
  correspondeFiltro: boolean
  temFilhosVisiveis: boolean
}

export interface ResumoAzureDevops {
  total: number
  porCategoria: Record<CategoriaEstado, number>
  percentualConcluido: number
  pessoas: number
  esforcoTotal: number
  trabalhoRestante: number
  semResponsavel: number
}

export interface BuscaRecenteAzureDevops {
  id: number
  titulo: string
  tipo: string
  organizacao: string
  total: number
  buscadoEm: string
}
