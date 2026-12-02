import type { ArvoreAzureDevops, BuscaRecenteAzureDevops } from '../types'

export const LIMITE_BUSCAS_RECENTES = 8

export function registrarBuscaRecente(
  recentes: BuscaRecenteAzureDevops[],
  arvore: ArvoreAzureDevops
): BuscaRecenteAzureDevops[] {
  const raiz = arvore.itens.find((item) => item.id === arvore.raiz)
  if (!raiz) return recentes
  const nova: BuscaRecenteAzureDevops = {
    id: raiz.id,
    titulo: raiz.titulo,
    tipo: raiz.tipo,
    organizacao: arvore.organizacao,
    total: arvore.itens.length,
    buscadoEm: arvore.buscadoEm,
  }
  return [nova, ...recentes.filter((busca) => busca.id !== nova.id)].slice(
    0,
    LIMITE_BUSCAS_RECENTES
  )
}

export function isListaBuscasRecentes(valor: unknown): valor is BuscaRecenteAzureDevops[] {
  return (
    Array.isArray(valor) &&
    valor.every(
      (busca) =>
        typeof busca === 'object' &&
        busca !== null &&
        typeof (busca as BuscaRecenteAzureDevops).id === 'number' &&
        typeof (busca as BuscaRecenteAzureDevops).titulo === 'string'
    )
  )
}
