import type { ItemAzureDevops } from '../types'

export type FormatoExportacao = 'csv' | 'markdown' | 'json'

export type FormatoCopia = 'markdown' | 'texto' | 'json' | 'tabela' | 'lista'

export interface OpcaoFormatoCopia {
  formato: FormatoCopia
  rotulo: string
  detalhe: string
}

export const OPCOES_FORMATO_COPIA: OpcaoFormatoCopia[] = [
  { formato: 'markdown', rotulo: 'Markdown', detalhe: 'Organizado por nível, com descrições' },
  { formato: 'texto', rotulo: 'Texto simples', detalhe: 'Para colar no Teams, WhatsApp ou e-mail' },
  { formato: 'json', rotulo: 'JSON', detalhe: 'Em árvore, com os filhos dentro de cada item' },
  { formato: 'tabela', rotulo: 'Tabela', detalhe: 'Cola em colunas no Excel ou Sheets' },
  { formato: 'lista', rotulo: 'Lista curta', detalhe: 'Só tipo, número, título e link' },
]

const SEPARADOR_CSV = ';'
const SEPARADOR_TABELA = '\t'
const BOM_UTF8 = '﻿'
const RECUO_LISTA = '  '
const RECUO_TEXTO = '    '
const NIVEL_TITULO_ITEM = 3
const NIVEL_TITULO_MAXIMO = 6
const LINHA_DIVISORIA_TEXTO = '─'.repeat(40)

const TIPOS_MIME: Record<FormatoExportacao, string> = {
  csv: 'text/csv;charset=utf-8',
  markdown: 'text/markdown;charset=utf-8',
  json: 'application/json;charset=utf-8',
}

const EXTENSOES: Record<FormatoExportacao, string> = {
  csv: 'csv',
  markdown: 'md',
  json: 'json',
}

const COLUNAS_TABELA: Array<[string, (item: ItemAzureDevops) => string | number | null]> = [
  ['Tipo', (item) => item.tipo],
  ['ID', (item) => item.id],
  ['Título', (item) => item.titulo],
  ['Link', (item) => item.link],
  ['Estado', (item) => item.estado],
  ['Responsável', (item) => item.responsavel?.nome ?? null],
  ['E-mail', (item) => item.responsavel?.email ?? null],
  ['Pai', (item) => item.pai],
  ['Nível', (item) => item.nivel],
  ['Sprint', (item) => item.sprint],
  ['Área', (item) => item.area],
  ['Tags', (item) => item.tags.join(', ')],
  ['Prioridade', (item) => item.prioridade],
  ['Esforço', (item) => item.esforco],
  ['Trabalho restante (h)', (item) => item.trabalhoRestante],
  ['Criado em', (item) => item.criadoEm],
  ['Alterado em', (item) => item.alteradoEm],
  ['Descrição', (item) => item.descricao],
  ['Critérios de aceite', (item) => item.criteriosAceite],
]

export interface NoJsonAzureDevops {
  id: number
  tipo: string
  titulo: string
  link: string
  estado: string
  responsavel: string | null
  email: string | null
  sprint: string | null
  area: string | null
  tags: string[]
  prioridade: number | null
  esforco: number | null
  trabalhoRestante: number | null
  descricao: string | null
  criteriosAceite: string | null
  criadoEm: string | null
  alteradoEm: string | null
  filhos: NoJsonAzureDevops[]
}

/**
 * Para cada item, encontra o ancestral mais próximo que também está na seleção. Assim a
 * hierarquia continua certa mesmo quando um filtro tirou itens do meio do caminho.
 */
function mapearPaisNaSelecao(
  itens: ItemAzureDevops[],
  todos: ItemAzureDevops[]
): Map<number, number | null> {
  const porId = new Map(todos.map((item) => [item.id, item]))
  const selecionados = new Set(itens.map((item) => item.id))
  const pais = new Map<number, number | null>()

  for (const item of itens) {
    let atual = item.pai
    while (atual !== null && !selecionados.has(atual)) {
      atual = porId.get(atual)?.pai ?? null
    }
    pais.set(item.id, atual)
  }
  return pais
}

function calcularProfundidades(
  itens: ItemAzureDevops[],
  pais: Map<number, number | null>
): Map<number, number> {
  const profundidades = new Map<number, number>()
  for (const item of itens) {
    const pai = pais.get(item.id) ?? null
    profundidades.set(item.id, pai === null ? 0 : (profundidades.get(pai) ?? 0) + 1)
  }
  return profundidades
}

function rotuloItem(item: ItemAzureDevops): string {
  return `${item.tipo} #${item.id} · ${item.titulo}`
}

function formatarNumero(valor: number): string {
  return valor.toLocaleString('pt-BR')
}

function dataDeHoje(): string {
  return new Date().toLocaleDateString('pt-BR')
}

function contarPorTipo(itens: ItemAzureDevops[]): string {
  const totais = new Map<string, number>()
  for (const item of itens) totais.set(item.tipo, (totais.get(item.tipo) ?? 0) + 1)
  return [...totais.entries()].map(([tipo, total]) => `${total} ${tipo}`).join(', ')
}

function camposDoItem(item: ItemAzureDevops): Array<[string, string]> {
  const campos: Array<[string, string]> = [
    ['Tipo', item.tipo],
    ['ID', `#${item.id}`],
    ['Título', item.titulo],
    ['Link', item.link],
    ['Estado', item.estado],
    ['Responsável', item.responsavel?.nome ?? 'Sem responsável'],
    ['Sprint', item.sprint ?? 'Sem sprint'],
  ]
  if (item.area) campos.push(['Área', item.area])
  if (item.tags.length > 0) campos.push(['Tags', item.tags.join(', ')])
  if (item.prioridade !== null) campos.push(['Prioridade', String(item.prioridade)])
  if (item.esforco !== null) campos.push(['Esforço', formatarNumero(item.esforco)])
  if (item.trabalhoRestante !== null)
    campos.push(['Trabalho restante', `${formatarNumero(item.trabalhoRestante)} h`])
  return campos
}

function tituloDoDocumento(itens: ItemAzureDevops[], profundidades: Map<number, number>): string {
  const raizes = itens.filter((item) => profundidades.get(item.id) === 0)
  const [primeira] = raizes
  if (raizes.length === 1 && primeira) return rotuloItem(primeira)
  return 'Work items do Azure DevOps'
}

function resumoDoDocumento(itens: ItemAzureDevops[]): string {
  const total = itens.length === 1 ? '1 item' : `${itens.length} itens`
  return `${total} (${contarPorTipo(itens)}) · copiado em ${dataDeHoje()}`
}

function manterQuebrasMarkdown(texto: string): string {
  return texto.replace(/([^\n])\n(?!\n)/g, '$1  \n')
}

function secaoMarkdown(
  item: ItemAzureDevops,
  profundidade: number,
  pai: ItemAzureDevops | undefined
): string {
  const nivelTitulo = Math.min(NIVEL_TITULO_ITEM + profundidade, NIVEL_TITULO_MAXIMO)
  const campos = camposDoItem(item)
    .filter(([rotulo]) => rotulo !== 'ID' && rotulo !== 'Título')
    .map(([rotulo, valor]) => `- **${rotulo}:** ${valor}`)
  if (pai) campos.push(`- **Pai:** [${rotuloItem(pai)}](${pai.link})`)

  const partes = [
    `${'#'.repeat(nivelTitulo)} ${rotuloItem(item)}`,
    campos.join('\n'),
    `**Descrição**\n\n${item.descricao ? manterQuebrasMarkdown(item.descricao) : '_Sem descrição._'}`,
  ]
  if (item.criteriosAceite)
    partes.push(`**Critérios de aceite**\n\n${manterQuebrasMarkdown(item.criteriosAceite)}`)
  return partes.join('\n\n')
}

export function gerarMarkdown(itens: ItemAzureDevops[], todos: ItemAzureDevops[] = itens): string {
  if (itens.length === 0) return ''
  const porId = new Map(todos.map((item) => [item.id, item]))
  const pais = mapearPaisNaSelecao(itens, todos)
  const profundidades = calcularProfundidades(itens, pais)

  const blocos = [`# ${tituloDoDocumento(itens, profundidades)}`, `> ${resumoDoDocumento(itens)}`]

  if (itens.length > 1) {
    blocos.push('## Estrutura', gerarListaLinks(itens, todos))
  }

  blocos.push('## Detalhes')
  for (const item of itens) {
    const pai = pais.get(item.id) ?? null
    blocos.push(
      secaoMarkdown(
        item,
        profundidades.get(item.id) ?? 0,
        pai === null ? undefined : porId.get(pai)
      ),
      '---'
    )
  }
  blocos.pop()
  return `${blocos.join('\n\n')}\n`
}

export function gerarListaLinks(
  itens: ItemAzureDevops[],
  todos: ItemAzureDevops[] = itens
): string {
  const profundidades = calcularProfundidades(itens, mapearPaisNaSelecao(itens, todos))
  return itens
    .map((item) => {
      const recuo = RECUO_LISTA.repeat(profundidades.get(item.id) ?? 0)
      const responsavel = item.responsavel ? ` · ${item.responsavel.nome}` : ''
      return `${recuo}- **${item.tipo}** [#${item.id} ${item.titulo}](${item.link}) — ${item.estado}${responsavel}`
    })
    .join('\n')
}

function recuarLinhas(texto: string, recuo: string): string {
  return texto
    .split('\n')
    .map((linha) => (linha === '' ? linha : `${recuo}${linha}`))
    .join('\n')
}

export function gerarTextoSimples(
  itens: ItemAzureDevops[],
  todos: ItemAzureDevops[] = itens
): string {
  if (itens.length === 0) return ''
  const profundidades = calcularProfundidades(itens, mapearPaisNaSelecao(itens, todos))

  const blocos = itens.map((item) => {
    const linhas = [
      `[${item.tipo.toUpperCase()}] #${item.id} · ${item.titulo}`,
      ...camposDoItem(item)
        .filter(([rotulo]) => !['Tipo', 'ID', 'Título'].includes(rotulo))
        .map(([rotulo, valor]) => `${rotulo}: ${valor}`),
      '',
      'Descrição:',
      item.descricao ?? '(sem descrição)',
    ]
    if (item.criteriosAceite) linhas.push('', 'Critérios de aceite:', item.criteriosAceite)
    return recuarLinhas(linhas.join('\n'), RECUO_TEXTO.repeat(profundidades.get(item.id) ?? 0))
  })

  return `${blocos.join(`\n\n${LINHA_DIVISORIA_TEXTO}\n\n`)}\n`
}

function paraNoJson(item: ItemAzureDevops): NoJsonAzureDevops {
  return {
    id: item.id,
    tipo: item.tipo,
    titulo: item.titulo,
    link: item.link,
    estado: item.estado,
    responsavel: item.responsavel?.nome ?? null,
    email: item.responsavel?.email ?? null,
    sprint: item.sprint,
    area: item.area,
    tags: item.tags,
    prioridade: item.prioridade,
    esforco: item.esforco,
    trabalhoRestante: item.trabalhoRestante,
    descricao: item.descricao,
    criteriosAceite: item.criteriosAceite,
    criadoEm: item.criadoEm,
    alteradoEm: item.alteradoEm,
    filhos: [],
  }
}

export function aninharItens(
  itens: ItemAzureDevops[],
  todos: ItemAzureDevops[] = itens
): NoJsonAzureDevops[] {
  const pais = mapearPaisNaSelecao(itens, todos)
  const nos = new Map(itens.map((item) => [item.id, paraNoJson(item)]))
  const raizes: NoJsonAzureDevops[] = []

  for (const item of itens) {
    const no = nos.get(item.id)
    if (!no) continue
    const pai = pais.get(item.id) ?? null
    const noPai = pai === null ? undefined : nos.get(pai)
    if (noPai) noPai.filhos.push(no)
    else raizes.push(no)
  }
  return raizes
}

export function gerarJson(itens: ItemAzureDevops[], todos: ItemAzureDevops[] = itens): string {
  const raizes = aninharItens(itens, todos)
  return JSON.stringify(raizes.length === 1 ? raizes[0] : raizes, null, 2)
}

function celula(valor: string | number | null): string {
  if (valor === null) return ''
  const texto = typeof valor === 'number' ? formatarNumero(valor) : valor
  return `"${texto.replace(/"/g, '""')}"`
}

function gerarTabela(itens: ItemAzureDevops[], separador: string): string {
  const cabecalho = COLUNAS_TABELA.map(([titulo]) => celula(titulo)).join(separador)
  const linhas = itens.map((item) =>
    COLUNAS_TABELA.map(([, valor]) => celula(valor(item))).join(separador)
  )
  return [cabecalho, ...linhas].join('\r\n')
}

export function gerarCsv(itens: ItemAzureDevops[]): string {
  return BOM_UTF8 + gerarTabela(itens, SEPARADOR_CSV)
}

export function gerarConteudo(
  itens: ItemAzureDevops[],
  formato: FormatoExportacao,
  todos: ItemAzureDevops[] = itens
): string {
  if (formato === 'csv') return gerarCsv(itens)
  if (formato === 'markdown') return gerarMarkdown(itens, todos)
  return gerarJson(itens, todos)
}

export function gerarConteudoCopia(
  itens: ItemAzureDevops[],
  formato: FormatoCopia,
  todos: ItemAzureDevops[] = itens
): string {
  if (formato === 'markdown') return gerarMarkdown(itens, todos)
  if (formato === 'texto') return gerarTextoSimples(itens, todos)
  if (formato === 'json') return gerarJson(itens, todos)
  if (formato === 'tabela') return gerarTabela(itens, SEPARADOR_TABELA)
  return gerarListaLinks(itens, todos)
}

export function descricaoCopiaSubarvore(item: ItemAzureDevops, filtrado: boolean): string {
  if (item.totalFilhos === 0) return `#${item.id} com todos os campos`
  if (filtrado) return `#${item.id} e os itens abaixo dele que passam pelos filtros`
  return `#${item.id} e todos os itens abaixo dele`
}

export function rotuloFormatoCopia(formato: FormatoCopia): string {
  return OPCOES_FORMATO_COPIA.find((opcao) => opcao.formato === formato)?.rotulo ?? formato
}

export function nomeArquivoExportacao(raiz: number, formato: FormatoExportacao): string {
  return `azure-devops-${raiz}.${EXTENSOES[formato]}`
}

export function baixarArquivo(conteudo: string, nome: string, formato: FormatoExportacao): void {
  const url = URL.createObjectURL(new Blob([conteudo], { type: TIPOS_MIME[formato] }))
  const link = document.createElement('a')
  link.href = url
  link.download = nome
  link.click()
  URL.revokeObjectURL(url)
}
