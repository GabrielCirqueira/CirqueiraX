import type {
  ArtistaAnalise,
  HistoriaRetrospectiva,
  ItemComImagemMusica,
  MusicaAnalise,
  PerfilOuvinte,
  RetrospectivaAnual,
} from '../types'
import { NOMES_DIAS_SEMANA_EXTENSO } from './analiseMusica'
import { formatarNomeMesAbreviado } from './formatadoresMusica'

export const DURACAO_SLIDE_MS = 8000
export const DURACAO_SLIDE_LONGO_MS = 12000
export const MINUTOS_POR_DIA = 1440
const MINUTOS_POR_FILME = 120
const MINUTOS_VOO_SP_LISBOA = 600
const OPCOES_QUIZ = 4
const TAMANHO_TOPO_SLIDE = 5

export interface InfoPerfilOuvinte {
  nome: string
  frase: string
  descricao: string
  cor: string
}

export const INFO_PERFIL_OUVINTE: Record<PerfilOuvinte, InfoPerfilOuvinte> = {
  fiel: {
    nome: 'Coração fiel',
    frase: 'Quando você gosta de um artista, é pra valer.',
    descricao: 'Boa parte do seu tempo foi para os mesmos artistas do topo.',
    cor: 'cirqueira.musica.rosa',
  },
  explorador: {
    nome: 'Explorador de sons',
    frase: 'Seu ano foi de abrir portas para gente nova.',
    descricao: 'Muitos dos artistas que você ouviu apareceram pela primeira vez este ano.',
    cor: 'cirqueira.musica.ciano',
  },
  repetidor: {
    nome: 'Modo repeat',
    frase: 'Achou a música certa? Toca de novo. E de novo.',
    descricao: 'Quase tudo que entrou na sua vida tocou mais de uma vez.',
    cor: 'cirqueira.musica.amarelo',
  },
  coruja: {
    nome: 'Coruja da madrugada',
    frase: 'Sua trilha sonora começa quando o resto dorme.',
    descricao: 'Uma parte grande dos seus minutos foi entre meia-noite e 6h.',
    cor: 'cirqueira.musica.roxo',
  },
  maratonista: {
    nome: 'Maratonista',
    frase: 'Você não ouve uma música. Você ouve horas.',
    descricao: 'Suas sessões de música costumam ser longas, sem pausa.',
    cor: 'cirqueira.musica.laranja',
  },
  garimpeiro: {
    nome: 'Garimpeiro de faixas',
    frase: 'Pula sem dó até achar a faixa perfeita.',
    descricao: 'Você pula bastante: só fica o que acerta em cheio.',
    cor: 'cirqueira.musica.verde',
  },
  ecletico: {
    nome: 'Eclético',
    frase: 'Um pouco de tudo, na medida certa.',
    descricao: 'Nenhum traço domina: seu jeito de ouvir é equilibrado.',
    cor: 'cirqueira.musica.azul',
  },
}

export const ROTULOS_TRACO_OUVINTE: Record<PerfilOuvinte, string> = {
  fiel: 'Fidelidade aos favoritos',
  explorador: 'Descoberta de artistas',
  repetidor: 'Repetição de faixas',
  coruja: 'Escuta de madrugada',
  maratonista: 'Sessões longas',
  garimpeiro: 'Pulos',
  ecletico: 'Equilíbrio',
}

export type ChavePeriodoDia = keyof HistoriaRetrospectiva['periodosDoDia']

export const ROTULOS_PERIODO_DIA: Record<ChavePeriodoDia, string> = {
  madrugada: 'Madrugada',
  manha: 'Manhã',
  tarde: 'Tarde',
  noite: 'Noite',
}

export const FAIXAS_PERIODO_DIA: Record<ChavePeriodoDia, string> = {
  madrugada: '0h às 6h',
  manha: '6h às 12h',
  tarde: '12h às 18h',
  noite: '18h à meia-noite',
}

export const DESCRICAO_PERIODO_DIA: Record<ChavePeriodoDia, string> = {
  madrugada: 'entre meia-noite e 6h',
  manha: 'entre 6h e meio-dia',
  tarde: 'entre meio-dia e 18h',
  noite: 'depois das 18h',
}

export const CHAVES_SLIDE_RETROSPECTIVA = [
  'abertura',
  'minutos',
  'quiz',
  'musicaDoAno',
  'topMusicas',
  'corrida',
  'artistaDoAno',
  'topArtistas',
  'topAlbuns',
  'perfil',
  'horarios',
  'mesAMes',
  'descobertas',
  'recordes',
  'arquivo',
  'final',
] as const

export type ChaveSlideRetrospectiva = (typeof CHAVES_SLIDE_RETROSPECTIVA)[number]

export const FUNDOS_SLIDE: Record<ChaveSlideRetrospectiva, [string, string, string]> = {
  abertura: ['cirqueira.musica.tinta', 'cirqueira.musica.roxo', 'cirqueira.musica.rosa'],
  minutos: ['cirqueira.musica.verde', 'cirqueira.musica.ciano', 'cirqueira.musica.oceano'],
  quiz: ['cirqueira.musica.roxo', 'cirqueira.musica.vinho', 'cirqueira.musica.tinta'],
  musicaDoAno: ['cirqueira.musica.rosa', 'cirqueira.musica.laranja', 'cirqueira.musica.vinho'],
  topMusicas: ['cirqueira.musica.oceano', 'cirqueira.musica.tinta', 'cirqueira.musica.tinta'],
  corrida: ['cirqueira.musica.amarelo', 'cirqueira.musica.laranja', 'cirqueira.musica.vinho'],
  artistaDoAno: ['cirqueira.musica.azul', 'cirqueira.musica.roxo', 'cirqueira.musica.tinta'],
  topArtistas: ['cirqueira.musica.vinho', 'cirqueira.musica.tinta', 'cirqueira.musica.tinta'],
  topAlbuns: ['cirqueira.musica.laranja', 'cirqueira.musica.vinho', 'cirqueira.musica.tinta'],
  perfil: ['cirqueira.musica.tinta', 'cirqueira.musica.oceano', 'cirqueira.musica.roxo'],
  horarios: ['cirqueira.musica.oceano', 'cirqueira.musica.roxo', 'cirqueira.musica.tinta'],
  mesAMes: ['cirqueira.musica.tinta', 'cirqueira.musica.vinho', 'cirqueira.musica.rosa'],
  descobertas: ['cirqueira.musica.ciano', 'cirqueira.musica.verde', 'cirqueira.musica.oceano'],
  recordes: ['cirqueira.musica.laranja', 'cirqueira.musica.rosa', 'cirqueira.musica.roxo'],
  arquivo: ['cirqueira.musica.creme', 'cirqueira.musica.creme', 'cirqueira.musica.amarelo'],
  final: ['cirqueira.musica.verde', 'cirqueira.musica.oceano', 'cirqueira.musica.tinta'],
}

export const SLIDES_FUNDO_CLARO: ReadonlySet<ChaveSlideRetrospectiva> = new Set([
  'minutos',
  'corrida',
  'arquivo',
  'descobertas',
])

export function listarSlidesDisponiveis(
  dados: RetrospectivaAnual,
  historia: HistoriaRetrospectiva | undefined
): ChaveSlideRetrospectiva[] {
  const disponivel: Record<ChaveSlideRetrospectiva, boolean> = {
    abertura: true,
    minutos: true,
    quiz: dados.topMusicas.length >= 2,
    musicaDoAno: dados.topMusicas.length > 0,
    topMusicas: dados.topMusicas.length > 1,
    corrida: (historia?.corridaArtistas.length ?? 0) > 1,
    artistaDoAno: dados.topArtistas.length > 0,
    topArtistas: dados.topArtistas.length > 1,
    topAlbuns: dados.topAlbuns.length > 0,
    perfil: Boolean(historia),
    horarios: Boolean(historia),
    mesAMes: dados.meses.some((mes) => mes.minutos > 0),
    descobertas: dados.artistasNovos > 0,
    recordes: Boolean(dados.diaRecorde),
    arquivo: montarArquivoDoAno(dados, historia).length > 0,
    final: true,
  }
  return CHAVES_SLIDE_RETROSPECTIVA.filter((chave) => disponivel[chave])
}

export function duracaoDoSlide(chave: ChaveSlideRetrospectiva): number {
  if (chave === 'corrida' || chave === 'quiz' || chave === 'final') {
    return DURACAO_SLIDE_LONGO_MS
  }
  return DURACAO_SLIDE_MS
}

export function topParaSlide<T>(itens: T[]): T[] {
  return itens.slice(0, TAMANHO_TOPO_SLIDE)
}

function embaralharComSemente<T>(itens: T[], semente: number): T[] {
  const copia = [...itens]
  let estado = semente
  for (let indice = copia.length - 1; indice > 0; indice--) {
    estado = (estado * 9301 + 49297) % 233280
    const sorteado = Math.floor((estado / 233280) * (indice + 1))
    const atual = copia[indice] as T
    copia[indice] = copia[sorteado] as T
    copia[sorteado] = atual
  }
  return copia
}

export interface OpcaoQuizRetrospectiva {
  musica: MusicaAnalise
  correta: boolean
}

export function montarOpcoesQuiz(
  topMusicas: MusicaAnalise[],
  ano: number
): OpcaoQuizRetrospectiva[] {
  const opcoes = topMusicas.slice(0, OPCOES_QUIZ).map((musica, indice) => ({
    musica,
    correta: indice === 0,
  }))
  return embaralharComSemente(opcoes, ano)
}

export interface EquivalenciaMinutos {
  dias: number
  filmes: number
  voos: number
}

export function calcularEquivalencias(minutos: number): EquivalenciaMinutos {
  return {
    dias: Math.round((minutos / MINUTOS_POR_DIA) * 10) / 10,
    filmes: Math.floor(minutos / MINUTOS_POR_FILME),
    voos: Math.floor(minutos / MINUTOS_VOO_SP_LISBOA),
  }
}

export function calcularPercentualDoAnoOuvindo(dados: RetrospectivaAnual, agora: Date): number {
  const inicio = Date.UTC(dados.ano, 0, 1)
  const fimAno = Date.UTC(dados.ano + 1, 0, 1)
  const fim = dados.emAndamento ? Math.min(agora.getTime(), fimAno) : fimAno
  const minutosDecorridos = Math.max(1, (fim - inicio) / 60000)
  return Math.round((dados.totalMinutos / minutosDecorridos) * 1000) / 10
}

export function diasNoAno(ano: number): number {
  const bissexto = (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0
  return bissexto ? 366 : 365
}

export interface LinhaCorrida {
  artista: ArtistaAnalise
  minutos: number
  percentual: number
  posicao: number
}

export function montarQuadroCorrida(
  corrida: HistoriaRetrospectiva['corridaArtistas'],
  indiceMes: number
): LinhaCorrida[] {
  const linhas = corrida.map((linha) => ({
    artista: linha.artista,
    minutos: linha.acumulado[indiceMes] ?? 0,
  }))
  const maior = Math.max(1, ...linhas.map((linha) => linha.minutos))
  const ordenadas = [...linhas].sort((a, b) => b.minutos - a.minutos)
  return linhas.map((linha) => ({
    ...linha,
    percentual: Math.max(2, (linha.minutos / maior) * 100),
    posicao: ordenadas.indexOf(linha),
  }))
}

export function ultimoMesComDados(dados: RetrospectivaAnual): number {
  const indices = dados.meses
    .map((mes, indice) => (mes.minutos > 0 ? indice : -1))
    .filter((indice) => indice >= 0)
  return indices.length > 0 ? Math.max(...indices) : 0
}

export function encontrarMesMaisIntenso(dados: RetrospectivaAnual) {
  const ordenados = [...dados.meses].sort((a, b) => b.minutos - a.minutos)
  const primeiro = ordenados[0]
  if (!primeiro || primeiro.minutos === 0) return null
  return primeiro
}

export function encontrarPeriodoFavorito(
  periodos: HistoriaRetrospectiva['periodosDoDia']
): ChavePeriodoDia {
  const chaves = Object.keys(periodos) as ChavePeriodoDia[]
  return chaves.reduce((melhor, chave) => (periodos[chave] > periodos[melhor] ? chave : melhor))
}

export function encontrarDiaSemanaFavorito(diasSemana: number[]): string {
  const maior = Math.max(...diasSemana)
  return NOMES_DIAS_SEMANA_EXTENSO[diasSemana.indexOf(maior)] ?? '—'
}

export function percentualDe(parte: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((parte / total) * 1000) / 10
}

export function descreverPosicaoFa(posicaoFa: HistoriaRetrospectiva['posicaoFa']): string | null {
  if (!posicaoFa || posicaoFa.ouvintes < 2) return null
  if (posicaoFa.posicao === 1)
    return `o maior fã entre ${posicaoFa.ouvintes} ouvintes do CirqueiraX`
  return `${posicaoFa.posicao}º maior fã entre ${posicaoFa.ouvintes} ouvintes do CirqueiraX`
}

export interface MomentoArquivo {
  chave: string
  data: string
  titulo: string
  descricao: string
}

export function montarArquivoDoAno(
  dados: RetrospectivaAnual,
  historia: HistoriaRetrospectiva | undefined
): MomentoArquivo[] {
  const momentos: MomentoArquivo[] = []
  if (dados.maiorRepeticaoDiaria) {
    momentos.push({
      chave: 'repeticao',
      data: dados.maiorRepeticaoDiaria.data,
      titulo: 'O dia do repeat',
      descricao: `${dados.maiorRepeticaoDiaria.musica.nomeFaixa} tocou ${dados.maiorRepeticaoDiaria.vezes} vezes`,
    })
  }
  if (dados.diaRecorde) {
    momentos.push({
      chave: 'recorde',
      data: dados.diaRecorde.data,
      titulo: 'O dia que não parou',
      descricao: `${Math.round(dados.diaRecorde.minutos)} minutos de música num dia só`,
    })
  }
  if (historia?.sessoes.maratonaInicio && historia.sessoes.maratonaMinutos > 0) {
    momentos.push({
      chave: 'maratona',
      data: historia.sessoes.maratonaInicio,
      titulo: 'A maratona',
      descricao: `${historia.sessoes.maratonaMinutos} minutos seguidos, ${historia.sessoes.maratonaFaixas} faixas`,
    })
  }
  const descoberta = historia?.descobertas[0]
  if (descoberta) {
    momentos.push({
      chave: 'descoberta',
      data: converterDataUtc(descoberta.primeira),
      titulo: 'O começo de algo novo',
      descricao: `Primeira vez ouvindo ${descoberta.artista.nome}`,
    })
  }
  return momentos.sort((a, b) => a.data.localeCompare(b.data))
}

export function descreverSequencia(dados: RetrospectivaAnual): string {
  if (dados.maiorSequencia <= 1) return 'Nenhuma sequência longa ainda'
  return `${dados.maiorSequencia} dias seguidos ouvindo música`
}

export function corOpcaoQuiz(revelada: boolean, correta: boolean, escolhida: boolean): string {
  if (revelada && correta) return 'cirqueira.musica.verde'
  if (escolhida) return 'cirqueira.musica.rosa'
  return 'cirqueira.musica.vidro'
}

export function converterDataUtc(dataSql: string): string {
  return `${dataSql.replace(' ', 'T')}Z`
}

export type GestoPlayer = 'avancar' | 'voltar' | 'nenhum'

const LIMITE_ARRASTE_PX = 60
const LIMITE_TOQUE_MS = 350
const AREA_TOQUE_VOLTAR = 0.3

export interface DadosGestoPlayer {
  deslocamentoX: number
  duracaoMs: number
  posicaoRelativa: number
}

export function interpretarGestoPlayer({
  deslocamentoX,
  duracaoMs,
  posicaoRelativa,
}: DadosGestoPlayer): GestoPlayer {
  if (Math.abs(deslocamentoX) >= LIMITE_ARRASTE_PX) {
    return deslocamentoX < 0 ? 'avancar' : 'voltar'
  }
  if (duracaoMs > LIMITE_TOQUE_MS) return 'nenhum'
  return posicaoRelativa < AREA_TOQUE_VOLTAR ? 'voltar' : 'avancar'
}

export const CORES_LINHAS_CORRIDA = ['#FEE44F', '#FF6EC7', '#3DE0D2', '#FF7A3D', '#8E5CF7']

export const TOKENS_LINHAS_CORRIDA = [
  'cirqueira.musica.amarelo',
  'cirqueira.musica.rosa',
  'cirqueira.musica.ciano',
  'cirqueira.musica.laranja',
  'cirqueira.musica.roxo',
]

export function montarSerieCorrida(
  corrida: HistoriaRetrospectiva['corridaArtistas'],
  ultimoMes: number
): Record<string, string | number>[] {
  const serie: Record<string, string | number>[] = []
  for (let indice = 0; indice <= ultimoMes; indice++) {
    const ponto: Record<string, string | number> = { rotulo: formatarNomeMesAbreviado(indice + 1) }
    for (const linha of corrida) {
      ponto[linha.artista.nome] = linha.acumulado[indice] ?? 0
    }
    serie.push(ponto)
  }
  return serie
}

export function listarItensComImagemRetrospectiva(
  dados: RetrospectivaAnual,
  historia: HistoriaRetrospectiva | undefined
): ItemComImagemMusica[] {
  const itens: ItemComImagemMusica[] = [
    ...dados.topArtistas,
    ...dados.topMusicas,
    ...dados.topAlbuns,
  ]
  if (dados.primeiraMusica) itens.push(dados.primeiraMusica)
  if (!historia) return itens
  for (const linha of historia.corridaArtistas) itens.push(linha.artista)
  for (const linha of historia.musicaPorMes) {
    if (linha.musica) itens.push(linha.musica)
  }
  for (const descoberta of historia.descobertas) itens.push(descoberta.artista)
  return itens
}
