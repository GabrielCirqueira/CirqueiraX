import {
  ALTURA_RODAPE,
  type DadosDesenhoCapsula,
  type EstiloPrancheta,
  MARGEM_IMAGEM,
  type Prancheta,
} from './desenhoCapsula'
import { formatarMinutosParaHorasEMinutos } from './formatadoresMusica'
import type { FormatoTempoImagemCapsula } from './temasImagemCapsula'

export const ALTURA_GRANDE = 1800
export const ALTURA_MEDIA = 1300

export interface ItemListaCapsula {
  titulo: string
  subtitulo: string
  streams: number
  minutos: number
  imagem: HTMLImageElement | null
  circular: boolean
}

export function numero(valor: number): string {
  return valor.toLocaleString('pt-BR')
}

export function plural(valor: number, singular: string, pluralTexto: string): string {
  return `${numero(valor)} ${valor === 1 ? singular : pluralTexto}`
}

export function formatarTempoCapsula(
  minutos: number,
  formato: FormatoTempoImagemCapsula = 'padrao'
): string {
  const arredondado = Math.max(0, Math.round(minutos))
  if (formato === 'minutos') return `${numero(arredondado)} min`
  if (formato === 'horas') {
    const horas = arredondado / 60
    const formatado =
      horas >= 100 ? Math.round(horas).toLocaleString('pt-BR') : horas.toFixed(1).replace('.', ',')
    return `${formatado}h`
  }
  return formatarMinutosParaHorasEMinutos(arredondado)
}

export function montarResumoMetricas(
  estilo: EstiloPrancheta,
  metricas: { minutos?: number; streams?: number; faixasDistintas?: number },
  rotuloStreams: 'streams' | 'reproducoes' = 'streams'
): string {
  const partes: string[] = []
  if (estilo.mostrarMinutos && metricas.minutos !== undefined) {
    partes.push(formatarTempoCapsula(metricas.minutos, estilo.formatoTempo))
  }
  if (estilo.mostrarStreams && metricas.streams !== undefined) {
    partes.push(
      rotuloStreams === 'reproducoes'
        ? plural(metricas.streams, 'reprodução', 'reproduções')
        : plural(metricas.streams, 'stream', 'streams')
    )
  }
  if (estilo.mostrarFaixasDistintas && metricas.faixasDistintas !== undefined) {
    partes.push(plural(metricas.faixasDistintas, 'faixa', 'faixas'))
  }
  return partes.join(' · ')
}

export function montarMetricaItem(
  estilo: EstiloPrancheta,
  metricas: { streams: number; minutos: number },
  compacto = false
): string {
  const partes: string[] = []
  if (estilo.mostrarStreams) {
    partes.push(
      compacto ? `${numero(metricas.streams)}×` : plural(metricas.streams, 'stream', 'streams')
    )
  }
  if (estilo.mostrarMinutos) {
    partes.push(formatarTempoCapsula(metricas.minutos, estilo.formatoTempo))
  }
  return partes.join(' · ')
}

export function valorPrincipalMetrica(
  estilo: EstiloPrancheta,
  totalMinutos: number,
  totalStreams: number,
  faixasDistintas: number
): { valor: string; rotulo: string } | null {
  if (estilo.mostrarMinutos) {
    if (estilo.formatoTempo === 'horas') {
      const horas = totalMinutos / 60
      return {
        valor: horas >= 10 ? numero(Math.round(horas)) : horas.toFixed(1).replace('.', ','),
        rotulo: 'HORAS',
      }
    }
    return { valor: numero(Math.round(totalMinutos)), rotulo: 'MINUTOS' }
  }
  if (estilo.mostrarStreams) {
    return { valor: numero(totalStreams), rotulo: 'STREAMS' }
  }
  if (estilo.mostrarFaixasDistintas) {
    return { valor: numero(faixasDistintas), rotulo: 'FAIXAS' }
  }
  return null
}

export function montarListaPrincipalCapsula(
  estilo: EstiloPrancheta,
  dados: DadosDesenhoCapsula
): { rotulo: string; itens: ItemListaCapsula[] } {
  const { capsula, capasMusicas, fotosArtistas } = dados
  if (estilo.conteudo === 'artistas') {
    return {
      rotulo: 'TOP ARTISTAS',
      itens: capsula.topArtistas.slice(0, estilo.limiteItens).map((artista, indice) => ({
        titulo: artista.nomeArtista,
        subtitulo: montarMetricaItem(estilo, {
          streams: artista.totalStreams,
          minutos: artista.totalMinutos,
        }),
        streams: artista.totalStreams,
        minutos: artista.totalMinutos,
        imagem: fotosArtistas[indice] ?? null,
        circular: true,
      })),
    }
  }
  return {
    rotulo: 'TOP MÚSICAS',
    itens: capsula.topMusicas.slice(0, estilo.limiteItens).map((musica, indice) => ({
      titulo: musica.nomeFaixa,
      subtitulo: musica.artistaPrincipal,
      streams: musica.totalStreams,
      minutos: musica.totalMinutos,
      imagem: capasMusicas[indice] ?? null,
      circular: false,
    })),
  }
}

export function rotuloPosicao(estilo: EstiloPrancheta, indice: number): string {
  return estilo.mostrarPosicoes ? `${indice + 1}` : ''
}

export function limiteInferior(prancheta: Prancheta): number {
  const rodapeVisivel = prancheta.estilo.mostrarFonteRodape || prancheta.estilo.assinatura
  return prancheta.altura - (rodapeVisivel ? ALTURA_RODAPE + 20 : 60)
}

export function larguraUtil(prancheta: Prancheta): number {
  return prancheta.largura - MARGEM_IMAGEM * 2
}

export function paisagem(prancheta: Prancheta): boolean {
  return prancheta.largura > prancheta.altura
}

export function tamanhoQueCabe(
  prancheta: Prancheta,
  texto: string,
  larguraMaxima: number,
  inicial: number,
  peso = 800
): number {
  const { contexto, estilo } = prancheta
  let tamanho = inicial
  while (tamanho > 24) {
    contexto.font = `${peso} ${tamanho}px ${estilo.familia}`
    if (contexto.measureText(texto).width <= larguraMaxima) return tamanho
    tamanho -= 4
  }
  return tamanho
}

export function desenharCodigoBarras(
  prancheta: Prancheta,
  semente: string,
  x: number,
  y: number,
  largura: number
) {
  const { contexto, tema } = prancheta
  contexto.fillStyle = tema.texto
  let posicao = x
  let indice = 0
  while (posicao < x + largura) {
    const codigo = semente.charCodeAt(indice % semente.length) + indice
    const espessura = 2 + (codigo % 4) * 2
    if (indice % 2 === 0) contexto.fillRect(posicao, y, espessura, 90)
    posicao += espessura + 2
    indice += 1
  }
}
