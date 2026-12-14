import type { AjustesImagem, Retangulo } from '../types'

const LADO_MAXIMO_PREVIA = 1280
const LADO_BASE_EFEITOS = 1200
const CANAIS = 4
const VALOR_MAXIMO_CANAL = 255
const LUMINANCIA_R = 0.213
const LUMINANCIA_G = 0.715
const LUMINANCIA_B = 0.072
const FORCA_BRILHO = 0.25
const FORCA_TONS = 0.9
const FORCA_TEMPERATURA = 0.18
const FORCA_TONALIDADE_VERDE = 0.12
const FORCA_TONALIDADE_LATERAIS = 0.06
const FORCA_SEPIA = 0.9
const PISO_MAXIMO_DESBOTAR = 70
const FORCA_NITIDEZ = 1.6
const REDUCAO_NITIDEZ = 2
const LIMIAR_RUIDO = 28
const RAIO_MAXIMO_DESFOQUE_RELATIVO = 0.012
const RAIO_MINIMO_DESFOQUE = 1
const OPACIDADE_MAXIMA_VINHETA = 0.78
const RAIO_VINHETA = 0.72
const INICIO_VINHETA = 0.35
const OPACIDADE_MAXIMA_GRANULACAO = 0.55
const LADO_TEXTURA_GRANULACAO = 160
const DIVISOR_MOLDURA = 200

const CHAVES_PIXEL: Array<keyof AjustesImagem> = [
  'exposicao',
  'brilho',
  'contraste',
  'realces',
  'sombras',
  'saturacao',
  'temperatura',
  'tonalidade',
  'matiz',
  'nitidez',
  'suavizarRuido',
  'desfoque',
  'desbotar',
  'pretoEBranco',
  'sepia',
  'inverterCores',
]

type Matriz = [number, number, number, number, number, number, number, number, number]

interface EntradaCache {
  chave: string
  resultado: HTMLCanvasElement
}

const cacheCompleto = new WeakMap<object, EntradaCache>()
const cachePrevia = new WeakMap<object, EntradaCache>()
let texturaGranulacao: HTMLCanvasElement | null = null

function criarCanvas(largura: number, altura: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(largura))
  canvas.height = Math.max(1, Math.round(altura))
  return canvas
}

export function chaveAjustesPixel(ajustes: AjustesImagem): string {
  return CHAVES_PIXEL.map((chave) => String(ajustes[chave])).join('|')
}

export function temAjustesDePixel(ajustes: AjustesImagem): boolean {
  return CHAVES_PIXEL.some((chave) => ajustes[chave] !== 0 && ajustes[chave] !== false)
}

function multiplicar(a: Matriz, b: Matriz): Matriz {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
    a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
    a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
    a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
    a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
    a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
    a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ]
}

function matrizSaturacao(s: number): Matriz {
  return [
    LUMINANCIA_R + (1 - LUMINANCIA_R) * s,
    LUMINANCIA_G - LUMINANCIA_G * s,
    LUMINANCIA_B - LUMINANCIA_B * s,
    LUMINANCIA_R - LUMINANCIA_R * s,
    LUMINANCIA_G + (1 - LUMINANCIA_G) * s,
    LUMINANCIA_B - LUMINANCIA_B * s,
    LUMINANCIA_R - LUMINANCIA_R * s,
    LUMINANCIA_G - LUMINANCIA_G * s,
    LUMINANCIA_B + (1 - LUMINANCIA_B) * s,
  ]
}

function matrizMatiz(graus: number): Matriz {
  const angulo = (graus * Math.PI) / 180
  const c = Math.cos(angulo)
  const s = Math.sin(angulo)
  return [
    0.213 + c * 0.787 - s * 0.213,
    0.715 - c * 0.715 - s * 0.715,
    0.072 - c * 0.072 + s * 0.928,
    0.213 - c * 0.213 + s * 0.143,
    0.715 + c * 0.285 + s * 0.14,
    0.072 - c * 0.072 - s * 0.283,
    0.213 - c * 0.213 - s * 0.787,
    0.715 - c * 0.715 + s * 0.715,
    0.072 + c * 0.928 + s * 0.072,
  ]
}

function matrizSepia(quantidade: number): Matriz {
  const inv = 1 - quantidade
  return [
    0.393 + 0.607 * inv,
    0.769 - 0.769 * inv,
    0.189 - 0.189 * inv,
    0.349 - 0.349 * inv,
    0.686 + 0.314 * inv,
    0.168 - 0.168 * inv,
    0.272 - 0.272 * inv,
    0.534 - 0.534 * inv,
    0.131 + 0.869 * inv,
  ]
}

function montarMatrizCor(ajustes: AjustesImagem): Matriz | null {
  const saturacao = ajustes.pretoEBranco ? 0 : Math.max(0, 1 + ajustes.saturacao / 100)
  const usarSepia = ajustes.sepia && !ajustes.pretoEBranco
  if (saturacao === 1 && ajustes.matiz === 0 && !usarSepia) return null
  let matriz = matrizSaturacao(saturacao)
  if (ajustes.matiz !== 0) matriz = multiplicar(matrizMatiz(ajustes.matiz), matriz)
  if (usarSepia) matriz = multiplicar(matrizSepia(FORCA_SEPIA), matriz)
  return matriz
}

function tomBase(valor: number, ajustes: AjustesImagem): number {
  let x = valor / VALOR_MAXIMO_CANAL
  x *= 2 ** (ajustes.exposicao / 100)
  x += (ajustes.brilho / 100) * FORCA_BRILHO
  x = (x - 0.5) * Math.max(0, 1 + ajustes.contraste / 100) + 0.5
  const limitado = Math.min(1, Math.max(0, x))
  x += (ajustes.sombras / 100) * FORCA_TONS * limitado * (1 - limitado) ** 2
  x += (ajustes.realces / 100) * FORCA_TONS * limitado ** 2 * (1 - limitado)
  return x
}

function montarTabelasCanal(ajustes: AjustesImagem): [Float32Array, Float32Array, Float32Array] {
  const temperatura = ajustes.temperatura / 100
  const tonalidade = ajustes.tonalidade / 100
  const fatorR = 1 + temperatura * FORCA_TEMPERATURA + tonalidade * FORCA_TONALIDADE_LATERAIS
  const fatorG = 1 - tonalidade * FORCA_TONALIDADE_VERDE
  const fatorB = 1 - temperatura * FORCA_TEMPERATURA + tonalidade * FORCA_TONALIDADE_LATERAIS
  const r = new Float32Array(VALOR_MAXIMO_CANAL + 1)
  const g = new Float32Array(VALOR_MAXIMO_CANAL + 1)
  const b = new Float32Array(VALOR_MAXIMO_CANAL + 1)
  for (let valor = 0; valor <= VALOR_MAXIMO_CANAL; valor += 1) {
    const tom = tomBase(valor, ajustes) * VALOR_MAXIMO_CANAL
    r[valor] = tom * fatorR
    g[valor] = tom * fatorG
    b[valor] = tom * fatorB
  }
  return [r, g, b]
}

function montarTabelaFinal(ajustes: AjustesImagem): Uint8ClampedArray {
  const tabela = new Uint8ClampedArray(VALOR_MAXIMO_CANAL + 1)
  const piso = Math.round((ajustes.desbotar / 100) * PISO_MAXIMO_DESBOTAR)
  for (let valor = 0; valor <= VALOR_MAXIMO_CANAL; valor += 1) {
    const invertido = ajustes.inverterCores ? VALOR_MAXIMO_CANAL - valor : valor
    tabela[valor] = Math.max(invertido, piso)
  }
  return tabela
}

function indiceCanal(valor: number): number {
  if (valor <= 0) return 0
  if (valor >= VALOR_MAXIMO_CANAL) return VALOR_MAXIMO_CANAL
  return Math.round(valor)
}

function aplicarCor(dados: Uint8ClampedArray, ajustes: AjustesImagem) {
  const [tabelaR, tabelaG, tabelaB] = montarTabelasCanal(ajustes)
  const tabelaFinal = montarTabelaFinal(ajustes)
  const matriz = montarMatrizCor(ajustes)

  for (let i = 0; i < dados.length; i += CANAIS) {
    const r = tabelaR[dados[i] ?? 0] ?? 0
    const g = tabelaG[dados[i + 1] ?? 0] ?? 0
    const b = tabelaB[dados[i + 2] ?? 0] ?? 0
    if (matriz) {
      dados[i] = tabelaFinal[indiceCanal(matriz[0] * r + matriz[1] * g + matriz[2] * b)] ?? 0
      dados[i + 1] = tabelaFinal[indiceCanal(matriz[3] * r + matriz[4] * g + matriz[5] * b)] ?? 0
      dados[i + 2] = tabelaFinal[indiceCanal(matriz[6] * r + matriz[7] * g + matriz[8] * b)] ?? 0
      continue
    }
    dados[i] = tabelaFinal[indiceCanal(r)] ?? 0
    dados[i + 1] = tabelaFinal[indiceCanal(g)] ?? 0
    dados[i + 2] = tabelaFinal[indiceCanal(b)] ?? 0
  }
}

function desfocarCanvas(canvas: HTMLCanvasElement, raio: number) {
  const reducao = Math.max(RAIO_MINIMO_DESFOQUE, raio)
  const reduzido = criarCanvas(canvas.width / reducao, canvas.height / reducao)
  const contextoReduzido = reduzido.getContext('2d')
  const contexto = canvas.getContext('2d')
  if (!contextoReduzido || !contexto) return
  contextoReduzido.imageSmoothingEnabled = true
  contextoReduzido.imageSmoothingQuality = 'high'
  contextoReduzido.drawImage(canvas, 0, 0, reduzido.width, reduzido.height)
  contexto.save()
  contexto.clearRect(0, 0, canvas.width, canvas.height)
  contexto.imageSmoothingEnabled = true
  contexto.imageSmoothingQuality = 'high'
  contexto.drawImage(reduzido, 0, 0, canvas.width, canvas.height)
  contexto.restore()
}

/** Mistura com a versão borrada só onde a diferença é pequena (ruído), preservando contornos. */
function suavizarRuido(canvas: HTMLCanvasElement, dados: ImageData, quantidade: number) {
  const suave = criarCanvas(canvas.width, canvas.height)
  const contextoSuave = suave.getContext('2d', { willReadFrequently: true })
  if (!contextoSuave) return
  contextoSuave.drawImage(canvas, 0, 0)
  desfocarCanvas(suave, REDUCAO_NITIDEZ)
  const borrado = contextoSuave.getImageData(0, 0, suave.width, suave.height).data
  const forca = quantidade / 100
  const pixels = dados.data
  for (let i = 0; i < pixels.length; i += CANAIS) {
    for (let canal = 0; canal < 3; canal += 1) {
      const original = pixels[i + canal] ?? 0
      const diferenca = (borrado[i + canal] ?? 0) - original
      const peso = Math.max(0, 1 - Math.abs(diferenca) / LIMIAR_RUIDO)
      pixels[i + canal] = original + forca * peso * diferenca
    }
  }
}

function aplicarNitidez(canvas: HTMLCanvasElement, dados: ImageData, nitidez: number) {
  const suave = criarCanvas(canvas.width, canvas.height)
  const contextoSuave = suave.getContext('2d', { willReadFrequently: true })
  if (!contextoSuave) return
  contextoSuave.drawImage(canvas, 0, 0)
  desfocarCanvas(suave, REDUCAO_NITIDEZ)
  const borrado = contextoSuave.getImageData(0, 0, suave.width, suave.height).data
  const forca = (nitidez / 100) * FORCA_NITIDEZ
  const pixels = dados.data
  for (let i = 0; i < pixels.length; i += CANAIS) {
    for (let canal = 0; canal < 3; canal += 1) {
      const original = pixels[i + canal] ?? 0
      pixels[i + canal] = original + forca * (original - (borrado[i + canal] ?? 0))
    }
  }
}

function processarPixels(
  origem: CanvasImageSource,
  largura: number,
  altura: number,
  ajustes: AjustesImagem
): HTMLCanvasElement {
  const canvas = criarCanvas(largura, altura)
  const contexto = canvas.getContext('2d', { willReadFrequently: true })
  if (!contexto) return canvas
  contexto.imageSmoothingEnabled = true
  contexto.imageSmoothingQuality = 'high'
  contexto.drawImage(origem, 0, 0, canvas.width, canvas.height)

  if (ajustes.desfoque > 0) {
    const maiorLado = Math.max(canvas.width, canvas.height)
    desfocarCanvas(canvas, (ajustes.desfoque / 100) * RAIO_MAXIMO_DESFOQUE_RELATIVO * maiorLado)
  }

  const dados = contexto.getImageData(0, 0, canvas.width, canvas.height)
  if (ajustes.suavizarRuido > 0) {
    suavizarRuido(canvas, dados, ajustes.suavizarRuido)
    contexto.putImageData(dados, 0, 0)
  }
  if (ajustes.nitidez > 0) aplicarNitidez(canvas, dados, ajustes.nitidez)
  aplicarCor(dados.data, ajustes)
  contexto.putImageData(dados, 0, 0)
  return canvas
}

export interface FonteComTamanho {
  fonte: CanvasImageSource & object
  largura: number
  altura: number
}

export function obterFonteAjustada(
  { fonte, largura, altura }: FonteComTamanho,
  ajustes: AjustesImagem,
  rapido: boolean
): CanvasImageSource {
  if (!temAjustesDePixel(ajustes)) return fonte
  const cache = rapido ? cachePrevia : cacheCompleto
  const chave = chaveAjustesPixel(ajustes)
  const existente = cache.get(fonte)
  if (existente?.chave === chave) return existente.resultado

  const escala = rapido ? Math.min(1, LADO_MAXIMO_PREVIA / Math.max(largura, altura, 1)) : 1
  const resultado = processarPixels(fonte, largura * escala, altura * escala, ajustes)
  cache.set(fonte, { chave, resultado })
  return resultado
}

export function fonteAjustadaPronta(fonte: object, ajustes: AjustesImagem): boolean {
  if (!temAjustesDePixel(ajustes)) return true
  return cacheCompleto.get(fonte)?.chave === chaveAjustesPixel(ajustes)
}

function obterTexturaGranulacao(): HTMLCanvasElement | null {
  if (texturaGranulacao) return texturaGranulacao
  const canvas = criarCanvas(LADO_TEXTURA_GRANULACAO, LADO_TEXTURA_GRANULACAO)
  const contexto = canvas.getContext('2d')
  if (!contexto) return null
  const ruido = contexto.createImageData(canvas.width, canvas.height)
  for (let i = 0; i < ruido.data.length; i += CANAIS) {
    const valor = Math.random() * VALOR_MAXIMO_CANAL
    ruido.data[i] = valor
    ruido.data[i + 1] = valor
    ruido.data[i + 2] = valor
    ruido.data[i + 3] = VALOR_MAXIMO_CANAL
  }
  contexto.putImageData(ruido, 0, 0)
  texturaGranulacao = canvas
  return canvas
}

export function desenharEfeitosDeArea(
  contexto: CanvasRenderingContext2D,
  area: Retangulo,
  ajustes: AjustesImagem
) {
  if (ajustes.vinheta > 0) {
    const centroX = area.x + area.largura / 2
    const centroY = area.y + area.altura / 2
    const raio = Math.max(area.largura, area.altura) * RAIO_VINHETA
    const gradiente = contexto.createRadialGradient(
      centroX,
      centroY,
      raio * INICIO_VINHETA,
      centroX,
      centroY,
      raio
    )
    gradiente.addColorStop(0, 'rgba(0,0,0,0)')
    gradiente.addColorStop(
      1,
      `rgba(0,0,0,${((ajustes.vinheta / 100) * OPACIDADE_MAXIMA_VINHETA).toFixed(3)})`
    )
    contexto.save()
    contexto.fillStyle = gradiente
    contexto.fillRect(area.x, area.y, area.largura, area.altura)
    contexto.restore()
  }

  const textura = ajustes.granulacao > 0 ? obterTexturaGranulacao() : null
  const padrao = textura ? contexto.createPattern(textura, 'repeat') : null
  if (padrao) {
    const escala = Math.max(1, Math.max(area.largura, area.altura) / LADO_BASE_EFEITOS)
    padrao.setTransform(new DOMMatrix().translate(area.x, area.y).scale(escala))
    contexto.save()
    contexto.globalCompositeOperation = 'overlay'
    contexto.globalAlpha = (ajustes.granulacao / 100) * OPACIDADE_MAXIMA_GRANULACAO
    contexto.fillStyle = padrao
    contexto.fillRect(area.x, area.y, area.largura, area.altura)
    contexto.restore()
  }
}

export function desenharMoldura(
  contexto: CanvasRenderingContext2D,
  area: Retangulo,
  ajustes: AjustesImagem
) {
  if (ajustes.molduraEspessura <= 0) return
  const espessura = Math.max(
    1,
    Math.round((area.largura * ajustes.molduraEspessura) / DIVISOR_MOLDURA)
  )
  contexto.save()
  contexto.globalAlpha = 1
  contexto.globalCompositeOperation = 'source-over'
  contexto.fillStyle = ajustes.molduraCor
  contexto.fillRect(area.x, area.y, area.largura, espessura)
  contexto.fillRect(area.x, area.y + area.altura - espessura, area.largura, espessura)
  contexto.fillRect(area.x, area.y, espessura, area.altura)
  contexto.fillRect(area.x + area.largura - espessura, area.y, espessura, area.altura)
  contexto.restore()
}

export function gerarAmostraAjustes(
  fonte: FonteComTamanho,
  ajustes: AjustesImagem,
  ladoMaximo: number
): string {
  const escala = Math.min(1, ladoMaximo / Math.max(fonte.largura, fonte.altura, 1))
  const largura = Math.max(1, Math.round(fonte.largura * escala))
  const altura = Math.max(1, Math.round(fonte.altura * escala))
  const processada = temAjustesDePixel(ajustes)
    ? processarPixels(fonte.fonte, largura, altura, ajustes)
    : null
  const canvas = criarCanvas(largura, altura)
  const contexto = canvas.getContext('2d')
  if (!contexto) return ''
  contexto.imageSmoothingEnabled = true
  contexto.imageSmoothingQuality = 'high'
  contexto.drawImage(processada ?? fonte.fonte, 0, 0, largura, altura)
  desenharEfeitosDeArea(contexto, { x: 0, y: 0, largura, altura }, ajustes)
  return canvas.toDataURL('image/jpeg', 0.8)
}

const LARGURA_AMOSTRA_PADRAO = 160
const ALTURA_AMOSTRA_PADRAO = 100
let amostraPadrao: HTMLCanvasElement | null = null

export function obterAmostraPadrao(): FonteComTamanho {
  if (!amostraPadrao) {
    const canvas = criarCanvas(LARGURA_AMOSTRA_PADRAO, ALTURA_AMOSTRA_PADRAO)
    const contexto = canvas.getContext('2d')
    if (contexto) {
      const ceu = contexto.createLinearGradient(0, 0, 0, canvas.height)
      ceu.addColorStop(0, '#38BDF8')
      ceu.addColorStop(0.55, '#FDBA74')
      ceu.addColorStop(1, '#15803D')
      contexto.fillStyle = ceu
      contexto.fillRect(0, 0, canvas.width, canvas.height)
      contexto.fillStyle = '#FACC15'
      contexto.beginPath()
      contexto.arc(canvas.width * 0.72, canvas.height * 0.4, canvas.height * 0.16, 0, Math.PI * 2)
      contexto.fill()
    }
    amostraPadrao = canvas
  }
  return { fonte: amostraPadrao, largura: amostraPadrao.width, altura: amostraPadrao.height }
}

export interface OpcoesFotoAjustada {
  ladoMaximo?: number
  corFundo?: string | null
  rapido?: boolean
}

function fonteParaFotoAjustada(
  fonte: FonteComTamanho,
  ajustes: AjustesImagem,
  largura: number,
  altura: number,
  rapido: boolean
): CanvasImageSource {
  if (rapido) return obterFonteAjustada(fonte, ajustes, true)
  if (!temAjustesDePixel(ajustes)) return fonte.fonte
  return processarPixels(fonte.fonte, largura, altura, ajustes)
}

export function desenharFotoAjustada(
  fonte: FonteComTamanho,
  ajustes: AjustesImagem,
  { ladoMaximo, corFundo = null, rapido = false }: OpcoesFotoAjustada = {}
): HTMLCanvasElement {
  const escala = ladoMaximo ? Math.min(1, ladoMaximo / Math.max(fonte.largura, fonte.altura, 1)) : 1
  const largura = Math.max(1, Math.round(fonte.largura * escala))
  const altura = Math.max(1, Math.round(fonte.altura * escala))
  const canvas = criarCanvas(largura, altura)
  const contexto = canvas.getContext('2d')
  if (!contexto) return canvas

  const processada = fonteParaFotoAjustada(fonte, ajustes, largura, altura, rapido)
  const area = { x: 0, y: 0, largura, altura }

  if (corFundo) {
    contexto.fillStyle = corFundo
    contexto.fillRect(0, 0, largura, altura)
  }
  contexto.imageSmoothingEnabled = true
  contexto.imageSmoothingQuality = 'high'
  contexto.globalAlpha = ajustes.opacidade / 100
  contexto.drawImage(processada, 0, 0, largura, altura)
  contexto.globalAlpha = 1
  desenharEfeitosDeArea(contexto, area, ajustes)
  desenharMoldura(contexto, area, ajustes)
  return canvas
}

export function liberarCanvas(canvas: HTMLCanvasElement) {
  canvas.width = 0
  canvas.height = 0
}
