import type {
  FiltrosAzureDevops,
  ItemAzureDevops,
  LinhaArvoreVisivel,
  OpcaoFiltro,
  OpcoesFiltroAzureDevops,
  ResumoAzureDevops,
} from '../types'
import { categoriaDoEstado } from './apresentacao'

export const SEM_RESPONSAVEL = '__sem_responsavel__'
export const SEM_SPRINT = '__sem_sprint__'
const CEM = 100

export const FILTROS_VAZIOS: FiltrosAzureDevops = {
  texto: '',
  tipos: [],
  estados: [],
  responsaveis: [],
  sprints: [],
  tags: [],
  somenteAbertos: false,
}

export function contarFiltrosAtivos(filtros: FiltrosAzureDevops): number {
  return [
    filtros.texto.trim() !== '',
    filtros.tipos.length > 0,
    filtros.estados.length > 0,
    filtros.responsaveis.length > 0,
    filtros.sprints.length > 0,
    filtros.tags.length > 0,
    filtros.somenteAbertos,
  ].filter(Boolean).length
}

export function normalizarTextoBusca(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

function contarValores(valores: string[]): OpcaoFiltro[] {
  const totais = new Map<string, number>()
  for (const valor of valores) totais.set(valor, (totais.get(valor) ?? 0) + 1)
  return [...totais.entries()]
    .map(([valor, total]) => ({ valor, total }))
    .sort((a, b) => b.total - a.total || a.valor.localeCompare(b.valor, 'pt-BR'))
}

export function montarOpcoesFiltro(itens: ItemAzureDevops[]): OpcoesFiltroAzureDevops {
  return {
    tipos: contarValores(itens.map((item) => item.tipo)),
    estados: contarValores(itens.map((item) => item.estado)),
    responsaveis: contarValores(itens.map((item) => item.responsavel?.nome ?? SEM_RESPONSAVEL)),
    sprints: contarValores(itens.map((item) => item.sprint ?? SEM_SPRINT)),
    tags: contarValores(itens.flatMap((item) => item.tags)),
  }
}

export function itemCorrespondeFiltros(
  item: ItemAzureDevops,
  filtros: FiltrosAzureDevops
): boolean {
  if (filtros.tipos.length > 0 && !filtros.tipos.includes(item.tipo)) return false
  if (filtros.estados.length > 0 && !filtros.estados.includes(item.estado)) return false
  if (filtros.somenteAbertos && categoriaDoEstado(item.estado) === 'concluido') return false
  if (
    filtros.responsaveis.length > 0 &&
    !filtros.responsaveis.includes(item.responsavel?.nome ?? SEM_RESPONSAVEL)
  )
    return false
  if (filtros.sprints.length > 0 && !filtros.sprints.includes(item.sprint ?? SEM_SPRINT))
    return false
  if (filtros.tags.length > 0 && !item.tags.some((tag) => filtros.tags.includes(tag))) return false

  const termo = normalizarTextoBusca(filtros.texto.trim().replace(/^#/, ''))
  if (termo === '') return true
  const alvo = normalizarTextoBusca(
    [String(item.id), item.titulo, item.descricao ?? '', item.criteriosAceite ?? ''].join(' ')
  )
  return alvo.includes(termo)
}

export function filtrarItens(
  itens: ItemAzureDevops[],
  filtros: FiltrosAzureDevops
): ItemAzureDevops[] {
  return itens.filter((item) => itemCorrespondeFiltros(item, filtros))
}

/**
 * Monta as linhas da árvore na ordem de leitura. Com filtro ativo, os itens que batem aparecem
 * junto com os pais deles (apagados), para não perder o contexto de onde cada um está.
 */
export function montarLinhasArvore(
  itens: ItemAzureDevops[],
  filtros: FiltrosAzureDevops,
  recolhidos: ReadonlySet<number>
): LinhaArvoreVisivel[] {
  const porId = new Map(itens.map((item) => [item.id, item]))
  const correspondentes = new Set(filtrarItens(itens, filtros).map((item) => item.id))
  const incluidos = new Set<number>()

  for (const id of correspondentes) {
    let atual: number | null = id
    while (atual !== null && !incluidos.has(atual)) {
      incluidos.add(atual)
      atual = porId.get(atual)?.pai ?? null
    }
  }

  const filhosVisiveis = new Map<number, number>()
  for (const item of itens) {
    if (item.pai !== null && incluidos.has(item.id)) {
      filhosVisiveis.set(item.pai, (filhosVisiveis.get(item.pai) ?? 0) + 1)
    }
  }

  const linhas: LinhaArvoreVisivel[] = []
  const ocultosPorRecolhimento = new Set<number>()
  for (const item of itens) {
    if (!incluidos.has(item.id)) continue
    if (item.pai !== null && (recolhidos.has(item.pai) || ocultosPorRecolhimento.has(item.pai))) {
      ocultosPorRecolhimento.add(item.id)
      continue
    }
    linhas.push({
      item,
      nivel: item.nivel,
      correspondeFiltro: correspondentes.has(item.id),
      temFilhosVisiveis: (filhosVisiveis.get(item.id) ?? 0) > 0,
    })
  }
  return linhas
}

export function idsComFilhos(itens: ItemAzureDevops[]): number[] {
  return itens.filter((item) => item.totalFilhos > 0).map((item) => item.id)
}

export function montarCaminho(itens: ItemAzureDevops[], id: number): ItemAzureDevops[] {
  const porId = new Map(itens.map((item) => [item.id, item]))
  const caminho: ItemAzureDevops[] = []
  let atual = porId.get(id)?.pai ?? null
  while (atual !== null) {
    const pai = porId.get(atual)
    if (!pai) break
    caminho.unshift(pai)
    atual = pai.pai
  }
  return caminho
}

export function listarFilhos(itens: ItemAzureDevops[], id: number): ItemAzureDevops[] {
  return itens.filter((item) => item.pai === id)
}

export function resumirItens(itens: ItemAzureDevops[]): ResumoAzureDevops {
  const porCategoria = { novo: 0, andamento: 0, concluido: 0 }
  const pessoas = new Set<string>()
  let esforcoTotal = 0
  let trabalhoRestante = 0
  let semResponsavel = 0

  for (const item of itens) {
    porCategoria[categoriaDoEstado(item.estado)] += 1
    if (item.responsavel) pessoas.add(item.responsavel.nome)
    if (!item.responsavel) semResponsavel += 1
    esforcoTotal += item.esforco ?? 0
    trabalhoRestante += item.trabalhoRestante ?? 0
  }

  return {
    total: itens.length,
    porCategoria,
    percentualConcluido:
      itens.length === 0 ? 0 : Math.round((porCategoria.concluido / itens.length) * CEM),
    pessoas: pessoas.size,
    esforcoTotal,
    trabalhoRestante,
    semResponsavel,
  }
}

export function rotuloResponsavel(valor: string): string {
  return valor === SEM_RESPONSAVEL ? 'Sem responsável' : valor
}

export function rotuloSprint(valor: string): string {
  return valor === SEM_SPRINT ? 'Sem sprint' : valor
}

/**
 * O item escolhido e tudo abaixo dele. Com filtros, os descendentes que não batem ficam de fora;
 * o próprio item entra sempre, porque foi ele que a pessoa escolheu copiar.
 */
export function listarSubarvore(
  itens: ItemAzureDevops[],
  id: number,
  filtros: FiltrosAzureDevops = FILTROS_VAZIOS
): ItemAzureDevops[] {
  const inicio = itens.findIndex((item) => item.id === id)
  const raiz = itens[inicio]
  if (!raiz) return []
  const subarvore = [raiz]
  for (const item of itens.slice(inicio + 1)) {
    if (item.nivel <= raiz.nivel) break
    if (itemCorrespondeFiltros(item, filtros)) subarvore.push(item)
  }
  return subarvore
}
