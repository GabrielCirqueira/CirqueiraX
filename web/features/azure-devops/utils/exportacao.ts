import type { ItemAzureDevops } from '../types'

export type FormatoExportacao = 'csv' | 'markdown' | 'json'

const SEPARADOR_CSV = ';'
const BOM_UTF8 = '﻿'
const RECUO_MARKDOWN = '  '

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

const COLUNAS_CSV: Array<[string, (item: ItemAzureDevops) => string | number | null]> = [
  ['ID', (item) => item.id],
  ['Pai', (item) => item.pai],
  ['Nível', (item) => item.nivel],
  ['Tipo', (item) => item.tipo],
  ['Título', (item) => item.titulo],
  ['Estado', (item) => item.estado],
  ['Responsável', (item) => item.responsavel?.nome ?? null],
  ['E-mail', (item) => item.responsavel?.email ?? null],
  ['Sprint', (item) => item.sprint],
  ['Área', (item) => item.area],
  ['Tags', (item) => item.tags.join(', ')],
  ['Prioridade', (item) => item.prioridade],
  ['Esforço', (item) => item.esforco],
  ['Trabalho restante (h)', (item) => item.trabalhoRestante],
  ['Criado em', (item) => item.criadoEm],
  ['Alterado em', (item) => item.alteradoEm],
  ['Link', (item) => item.link],
  ['Descrição', (item) => item.descricao],
]

function celulaCsv(valor: string | number | null): string {
  if (valor === null) return ''
  const texto = typeof valor === 'number' ? valor.toLocaleString('pt-BR') : valor
  return `"${texto.replace(/"/g, '""')}"`
}

export function gerarCsv(itens: ItemAzureDevops[]): string {
  const cabecalho = COLUNAS_CSV.map(([titulo]) => celulaCsv(titulo)).join(SEPARADOR_CSV)
  const linhas = itens.map((item) =>
    COLUNAS_CSV.map(([, valor]) => celulaCsv(valor(item))).join(SEPARADOR_CSV)
  )
  return BOM_UTF8 + [cabecalho, ...linhas].join('\r\n')
}

export function gerarMarkdown(itens: ItemAzureDevops[], comDescricao = false): string {
  const nivelMinimo = Math.min(...itens.map((item) => item.nivel))
  return itens
    .map((item) => {
      const recuo = RECUO_MARKDOWN.repeat(item.nivel - nivelMinimo)
      const responsavel = item.responsavel ? ` — ${item.responsavel.nome}` : ''
      const linha = `${recuo}- **${item.tipo}** [#${item.id} ${item.titulo}](${item.link}) · ${item.estado}${responsavel}`
      if (!comDescricao || !item.descricao) return linha
      const descricao = item.descricao
        .split('\n')
        .map((trecho) => `${recuo}${RECUO_MARKDOWN}> ${trecho}`)
        .join('\n')
      return `${linha}\n${descricao}`
    })
    .join('\n')
}

export function gerarConteudo(itens: ItemAzureDevops[], formato: FormatoExportacao): string {
  if (formato === 'csv') return gerarCsv(itens)
  if (formato === 'markdown') return gerarMarkdown(itens, true)
  return JSON.stringify(itens, null, 2)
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
