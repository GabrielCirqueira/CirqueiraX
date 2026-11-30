import type { CapsulaMensal, FonteMusica } from '../types'
import { urlCapaExibicao } from './capaMusica'
import { atribuicaoFonteMusica } from './fonteMusica'
import type {
  CantosImagemCapsula,
  ConteudoImagemCapsula,
  FormatoArquivoImagemCapsula,
  FormatoTempoImagemCapsula,
  FundoImagemCapsula,
  LimiteItensImagemCapsula,
  TemaImagemCapsula,
} from './temasImagemCapsula'
import { buscarInfoFormatoArquivoCapsula } from './temasImagemCapsula'

export const FONTE_TEXTO = 'Inter, "Segoe UI", Arial, sans-serif'
export const FONTE_MONO = '"JetBrains Mono", "Courier New", monospace'
export const MARGEM_IMAGEM = 80
export const ALTURA_RODAPE = 150
const COR_ICONE_SPOTIFY = '#1ED760'
const COR_ICONE_YOUTUBE = '#FF0033'
const COR_SIMBOLO_ICONE = '#FFFFFF'
const COR_ARCOS_SPOTIFY = '#121212'
const ASSINATURA = 'CirqueiraX'
const DESFOQUE_FUNDO_REDUZIDO = 'blur(6px) saturate(1.2)'
const LADO_FUNDO_DESFOCADO = 140
const OPACIDADE_VEU_CAPA = 0.62
const TAMANHO_GRAO = 160
const OPACIDADE_GRAO = 18
const LIMITE_CACHE_IMAGENS = 120

const cacheImagensCapsula = new Map<string, Promise<HTMLImageElement | null>>()
const imagensProntasCapsula = new Map<string, HTMLImageElement>()
const cacheCapasDesfocadas = new WeakMap<HTMLImageElement, HTMLCanvasElement>()
let canvasGraoCache: HTMLCanvasElement | null = null

export function ehImagemDesenhavel(imagem: unknown): imagem is HTMLImageElement {
  return imagem instanceof HTMLImageElement && imagem.complete && imagem.naturalWidth > 0
}

export function obterImagemCapsulaPronta(url: string | null): HTMLImageElement | null {
  if (!url) return null
  const urlFinal = urlCapaExibicao(url) ?? url
  const imagem = imagensProntasCapsula.get(urlFinal)
  return ehImagemDesenhavel(imagem) ? imagem : null
}

export interface EstiloPrancheta {
  cantos: CantosImagemCapsula
  familia: string
  titulo: string
  subtitulo: string
  assinatura: boolean
  fundo: FundoImagemCapsula
  brilho: boolean
  granulado: boolean
  conteudo: ConteudoImagemCapsula
  mostrarStreams: boolean
  mostrarMinutos: boolean
  mostrarFaixasDistintas: boolean
  mostrarCapas: boolean
  mostrarPosicoes: boolean
  mostrarPeriodo: boolean
  mostrarFonteRodape: boolean
  limiteItens: LimiteItensImagemCapsula
  formatoTempo: FormatoTempoImagemCapsula
}

export interface Prancheta {
  contexto: CanvasRenderingContext2D
  largura: number
  altura: number
  tema: TemaImagemCapsula
  estilo: EstiloPrancheta
}

export interface DadosDesenhoCapsula {
  capsula: CapsulaMensal
  fonte: FonteMusica
  capasMusicas: (HTMLImageElement | null)[]
  fotosArtistas: (HTMLImageElement | null)[]
}

export interface EstiloTexto {
  tamanho: number
  peso?: number
  cor: string
  larguraMaxima?: number
  alinhamento?: CanvasTextAlign
  fonte?: string
}

export function carregarImagemCapsula(url: string | null): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null)
  const urlFinal = urlCapaExibicao(url) ?? url
  const pronta = imagensProntasCapsula.get(urlFinal)
  if (ehImagemDesenhavel(pronta)) return Promise.resolve(pronta)
  const existente = cacheImagensCapsula.get(urlFinal)
  if (existente) return existente
  if (cacheImagensCapsula.size >= LIMITE_CACHE_IMAGENS) {
    const primeiraChave = cacheImagensCapsula.keys().next().value
    if (primeiraChave) {
      cacheImagensCapsula.delete(primeiraChave)
      imagensProntasCapsula.delete(primeiraChave)
    }
  }
  const promessa = new Promise<HTMLImageElement | null>((resolver) => {
    const imagem = new Image()
    imagem.crossOrigin = 'anonymous'
    imagem.decoding = 'async'
    imagem.onload = () => {
      if (ehImagemDesenhavel(imagem)) {
        imagensProntasCapsula.set(urlFinal, imagem)
        resolver(imagem)
        return
      }
      cacheImagensCapsula.delete(urlFinal)
      resolver(null)
    }
    imagem.onerror = () => {
      cacheImagensCapsula.delete(urlFinal)
      resolver(null)
    }
    imagem.src = urlFinal
  })
  cacheImagensCapsula.set(urlFinal, promessa)
  return promessa
}

function pintarGradiente(prancheta: Prancheta, alfa: number) {
  const { contexto, largura, altura, tema } = prancheta
  const gradiente = contexto.createLinearGradient(0, 0, largura * 0.4, altura)
  tema.fundo.forEach((cor, indice) => {
    gradiente.addColorStop(indice / Math.max(1, tema.fundo.length - 1), cor)
  })
  contexto.save()
  contexto.globalAlpha = alfa
  contexto.fillStyle = gradiente
  contexto.fillRect(0, 0, largura, altura)
  contexto.restore()
}

function obterCapaDesfocada(capa: HTMLImageElement): HTMLCanvasElement {
  const existente = cacheCapasDesfocadas.get(capa)
  if (existente) return existente
  const mini = document.createElement('canvas')
  mini.width = LADO_FUNDO_DESFOCADO
  mini.height = LADO_FUNDO_DESFOCADO
  const ctx = mini.getContext('2d')
  if (ctx) {
    ctx.filter = DESFOQUE_FUNDO_REDUZIDO
    ctx.drawImage(capa, -12, -12, LADO_FUNDO_DESFOCADO + 24, LADO_FUNDO_DESFOCADO + 24)
  }
  cacheCapasDesfocadas.set(capa, mini)
  return mini
}

function pintarCapaDesfocada(prancheta: Prancheta, capa: HTMLImageElement) {
  const { contexto, largura, altura } = prancheta
  const desfocada = obterCapaDesfocada(capa)
  const lado = Math.max(largura, altura) * 1.15
  contexto.save()
  contexto.imageSmoothingEnabled = true
  contexto.drawImage(desfocada, (largura - lado) / 2, (altura - lado) / 2, lado, lado)
  contexto.restore()
  pintarGradiente(prancheta, OPACIDADE_VEU_CAPA)
}

export function pintarFundo(prancheta: Prancheta, capa: HTMLImageElement | null = null) {
  const { contexto, largura, altura, tema, estilo } = prancheta
  const capaValida = ehImagemDesenhavel(capa) ? capa : null
  if (estilo.fundo === 'solido') {
    contexto.fillStyle = tema.fundo[0] ?? '#000000'
    contexto.fillRect(0, 0, largura, altura)
  }
  if (estilo.fundo === 'gradiente' || (estilo.fundo === 'capa' && !capaValida))
    pintarGradiente(prancheta, 1)
  if (estilo.fundo === 'capa' && capaValida) pintarCapaDesfocada(prancheta, capaValida)
  if (!tema.brilho || !estilo.brilho) return
  const raio = Math.max(largura, altura) * 0.55
  const brilho = contexto.createRadialGradient(largura * 0.85, 120, 40, largura * 0.85, 120, raio)
  brilho.addColorStop(0, tema.brilho)
  brilho.addColorStop(1, 'rgba(0, 0, 0, 0)')
  contexto.fillStyle = brilho
  contexto.fillRect(0, 0, largura, altura)
}

function limitarTexto(contexto: CanvasRenderingContext2D, texto: string, larguraMaxima: number) {
  if (contexto.measureText(texto).width <= larguraMaxima) return texto
  let inicio = 1
  let fim = texto.length
  while (inicio < fim) {
    const meio = Math.ceil((inicio + fim) / 2)
    if (contexto.measureText(`${texto.slice(0, meio)}…`).width <= larguraMaxima) {
      inicio = meio
    } else {
      fim = meio - 1
    }
  }
  return `${texto.slice(0, inicio).trimEnd()}…`
}

function obterCanvasGrao(): HTMLCanvasElement | null {
  if (canvasGraoCache) return canvasGraoCache
  const grao = document.createElement('canvas')
  grao.width = TAMANHO_GRAO
  grao.height = TAMANHO_GRAO
  const contextoGrao = grao.getContext('2d')
  if (!contextoGrao) return null
  const pixels = contextoGrao.createImageData(TAMANHO_GRAO, TAMANHO_GRAO)
  for (let indice = 0; indice < pixels.data.length; indice += 4) {
    const valor = Math.random() * 255
    pixels.data[indice] = valor
    pixels.data[indice + 1] = valor
    pixels.data[indice + 2] = valor
    pixels.data[indice + 3] = OPACIDADE_GRAO
  }
  contextoGrao.putImageData(pixels, 0, 0)
  canvasGraoCache = grao
  return grao
}

export function aplicarGranulado(prancheta: Prancheta) {
  if (!prancheta.estilo.granulado) return
  const { contexto, largura, altura } = prancheta
  const grao = obterCanvasGrao()
  if (!grao) return
  const padrao = contexto.createPattern(grao, 'repeat')
  if (!padrao) return
  contexto.save()
  contexto.fillStyle = padrao
  contexto.fillRect(0, 0, largura, altura)
  contexto.restore()
}

function raioDosCantos(prancheta: Prancheta, tamanho: number, raio: number): number {
  if (prancheta.estilo.cantos === 'retos') return 0
  if (prancheta.estilo.cantos === 'redondos') return tamanho / 2
  return raio
}

export function escrever(
  prancheta: Prancheta,
  texto: string,
  x: number,
  y: number,
  estilo: EstiloTexto
): number {
  const { contexto } = prancheta
  contexto.font = `${estilo.peso ?? 500} ${estilo.tamanho}px ${estilo.fonte ?? prancheta.estilo.familia}`
  contexto.fillStyle = estilo.cor
  contexto.textAlign = estilo.alinhamento ?? 'left'
  contexto.textBaseline = 'alphabetic'
  const final = estilo.larguraMaxima ? limitarTexto(contexto, texto, estilo.larguraMaxima) : texto
  contexto.fillText(final, x, y)
  contexto.textAlign = 'left'
  return contexto.measureText(final).width
}

export function retanguloArredondado(
  prancheta: Prancheta,
  x: number,
  y: number,
  largura: number,
  altura: number,
  raio: number,
  cor: string
) {
  const { contexto } = prancheta
  contexto.fillStyle = cor
  contexto.beginPath()
  contexto.roundRect(x, y, largura, altura, raio)
  contexto.fill()
}

export function desenharCapa(
  prancheta: Prancheta,
  imagem: HTMLImageElement | null,
  x: number,
  y: number,
  tamanho: number,
  raio = 12
) {
  const { contexto, tema } = prancheta
  contexto.save()
  contexto.beginPath()
  contexto.roundRect(x, y, tamanho, tamanho, raioDosCantos(prancheta, tamanho, raio))
  contexto.clip()
  contexto.fillStyle = tema.cartao
  contexto.fillRect(x, y, tamanho, tamanho)
  if (ehImagemDesenhavel(imagem)) {
    const escala = Math.min(tamanho / imagem.naturalWidth, tamanho / imagem.naturalHeight)
    const largura = imagem.naturalWidth * escala
    const altura = imagem.naturalHeight * escala
    contexto.drawImage(
      imagem,
      x + (tamanho - largura) / 2,
      y + (tamanho - altura) / 2,
      largura,
      altura
    )
  }
  contexto.restore()
}

export function linhaTracejada(prancheta: Prancheta, x: number, y: number, largura: number) {
  const { contexto, tema } = prancheta
  contexto.save()
  contexto.strokeStyle = tema.apagado
  contexto.lineWidth = 3
  contexto.setLineDash([12, 10])
  contexto.beginPath()
  contexto.moveTo(x, y)
  contexto.lineTo(x + largura, y)
  contexto.stroke()
  contexto.restore()
}

function desenharIconeSpotify(prancheta: Prancheta, x: number, y: number, raio: number) {
  const { contexto } = prancheta
  contexto.fillStyle = COR_ICONE_SPOTIFY
  contexto.beginPath()
  contexto.arc(x, y, raio, 0, Math.PI * 2)
  contexto.fill()
  contexto.strokeStyle = COR_ARCOS_SPOTIFY
  contexto.lineCap = 'round'
  const arcos = [
    { deslocamento: -0.28, largura: 0.56, espessura: 0.13, curva: 0.16 },
    { deslocamento: 0.02, largura: 0.48, espessura: 0.11, curva: 0.13 },
    { deslocamento: 0.28, largura: 0.4, espessura: 0.09, curva: 0.1 },
  ]
  for (const arco of arcos) {
    contexto.lineWidth = raio * arco.espessura
    contexto.beginPath()
    contexto.moveTo(x - raio * arco.largura, y + raio * arco.deslocamento)
    contexto.quadraticCurveTo(
      x,
      y + raio * (arco.deslocamento - arco.curva * 2),
      x + raio * arco.largura,
      y + raio * (arco.deslocamento + arco.curva * 0.4)
    )
    contexto.stroke()
  }
}

function desenharIconeYoutubeMusic(prancheta: Prancheta, x: number, y: number, raio: number) {
  const { contexto } = prancheta
  contexto.fillStyle = COR_ICONE_YOUTUBE
  contexto.beginPath()
  contexto.arc(x, y, raio, 0, Math.PI * 2)
  contexto.fill()
  contexto.strokeStyle = COR_SIMBOLO_ICONE
  contexto.lineWidth = raio * 0.09
  contexto.beginPath()
  contexto.arc(x, y, raio * 0.58, 0, Math.PI * 2)
  contexto.stroke()
  contexto.fillStyle = COR_SIMBOLO_ICONE
  contexto.beginPath()
  contexto.moveTo(x - raio * 0.2, y - raio * 0.3)
  contexto.lineTo(x + raio * 0.32, y)
  contexto.lineTo(x - raio * 0.2, y + raio * 0.3)
  contexto.closePath()
  contexto.fill()
}

export function desenharRodape(prancheta: Prancheta, fonte: FonteMusica) {
  const { largura, altura, tema, estilo } = prancheta
  if (!estilo.mostrarFonteRodape && !estilo.assinatura) return
  const base = altura - 70
  if (estilo.mostrarFonteRodape) {
    const raio = 26
    let x = MARGEM_IMAGEM + raio
    if (fonte !== 'youtube_music') {
      desenharIconeSpotify(prancheta, x, base - 10, raio)
      x += raio * 2 + 14
    }
    if (fonte !== 'spotify') {
      desenharIconeYoutubeMusic(prancheta, x, base - 10, raio)
      x += raio * 2 + 14
    }
    escrever(prancheta, atribuicaoFonteMusica(fonte), x - raio + 6, base, {
      tamanho: 28,
      peso: 600,
      cor: tema.texto,
      larguraMaxima: largura - x - MARGEM_IMAGEM - (estilo.assinatura ? 180 : 0),
    })
  }
  if (!estilo.assinatura) return
  escrever(prancheta, ASSINATURA, largura - MARGEM_IMAGEM, base, {
    tamanho: 26,
    cor: tema.apagado,
    alinhamento: 'right',
  })
}

export function desenharCabecalho(prancheta: Prancheta, rotulo: string, y: number): number {
  const { largura, tema, estilo } = prancheta
  const larguraMaxima = largura - MARGEM_IMAGEM * 2
  escrever(prancheta, estilo.titulo, MARGEM_IMAGEM, y, {
    tamanho: 30,
    peso: 700,
    cor: tema.destaque,
    larguraMaxima,
  })
  let cursor = y
  if (estilo.mostrarPeriodo) {
    cursor += 96
    escrever(prancheta, rotulo, MARGEM_IMAGEM, cursor, {
      tamanho: 80,
      peso: 800,
      cor: tema.texto,
      larguraMaxima,
    })
  }
  if (estilo.subtitulo) {
    cursor += estilo.mostrarPeriodo ? 48 : 54
    escrever(prancheta, estilo.subtitulo, MARGEM_IMAGEM, cursor, {
      tamanho: 30,
      peso: 600,
      cor: tema.textoSecundario,
      larguraMaxima,
    })
  }
  return cursor
}

export function quantidadeQueCabe(espaco: number, alturaItem: number, maximo: number): number {
  return Math.max(0, Math.min(maximo, Math.floor(espaco / alturaItem)))
}

export function canvasParaBlob(
  canvas: HTMLCanvasElement,
  formatoArquivo: FormatoArquivoImagemCapsula = 'png',
  qualidade = 0.92
): Promise<Blob> {
  const { mime } = buscarInfoFormatoArquivoCapsula(formatoArquivo)
  return new Promise((resolver, rejeitar) => {
    canvas.toBlob(
      (blob) => (blob ? resolver(blob) : rejeitar(new Error('Falha ao gerar a imagem'))),
      mime,
      formatoArquivo === 'png' ? undefined : qualidade
    )
  })
}
