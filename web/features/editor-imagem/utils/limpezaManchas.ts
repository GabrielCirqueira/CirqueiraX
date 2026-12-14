export interface Ponto {
  x: number
  y: number
}

export interface RecorteSalvo {
  x: number
  y: number
  dados: ImageData
}

const ANGULOS = 16
const DISTANCIAS = [1.05, 1.5, 2.2, 3]
const AREA_MAXIMA_DIRETA = 4000

/** Resolve a "membrana": espalha para dentro da máscara a diferença de luz medida na borda. */
function preencherDiferenca(
  diferenca: Float32Array,
  mascara: Uint8Array,
  largura: number,
  altura: number
) {
  if (largura * altura > AREA_MAXIMA_DIRETA && largura > 8 && altura > 8) {
    const l = Math.ceil(largura / 2)
    const a = Math.ceil(altura / 2)
    const menor = new Float32Array(l * a)
    const mascaraMenor = new Uint8Array(l * a)
    for (let y = 0; y < a; y += 1) {
      for (let x = 0; x < l; x += 1) {
        let soma = 0
        let conhecidos = 0
        for (const [dx, dy] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ] as const) {
          const px = x * 2 + dx
          const py = y * 2 + dy
          if (px >= largura || py >= altura || mascara[py * largura + px]) continue
          soma += diferenca[py * largura + px] ?? 0
          conhecidos += 1
        }
        if (conhecidos) menor[y * l + x] = soma / conhecidos
        else mascaraMenor[y * l + x] = 1
      }
    }
    preencherDiferenca(menor, mascaraMenor, l, a)
    for (let y = 0; y < altura; y += 1) {
      for (let x = 0; x < largura; x += 1) {
        const i = y * largura + x
        if (mascara[i]) diferenca[i] = menor[(y >> 1) * l + (x >> 1)] ?? 0
      }
    }
  }
  const voltas = largura * altura > AREA_MAXIMA_DIRETA ? 30 : 200
  for (let volta = 0; volta < voltas; volta += 1) {
    for (let y = 0; y < altura; y += 1) {
      for (let x = 0; x < largura; x += 1) {
        const i = y * largura + x
        if (!mascara[i]) continue
        const soma =
          (diferenca[x > 0 ? i - 1 : i] ?? 0) +
          (diferenca[x < largura - 1 ? i + 1 : i] ?? 0) +
          (diferenca[y > 0 ? i - largura : i] ?? 0) +
          (diferenca[y < altura - 1 ? i + largura : i] ?? 0)
        diferenca[i] = soma / 4
      }
    }
  }
}

function criarMascara(traco: Ponto[], raio: number, x: number, y: number, l: number, a: number) {
  const canvas = document.createElement('canvas')
  canvas.width = l
  canvas.height = a
  const contexto = canvas.getContext('2d', { willReadFrequently: true })
  const mascara = new Uint8Array(l * a)
  if (!contexto) return mascara
  contexto.lineCap = 'round'
  contexto.lineJoin = 'round'
  contexto.lineWidth = raio * 2
  contexto.beginPath()
  for (const [indice, ponto] of traco.entries()) {
    if (indice === 0) contexto.moveTo(ponto.x - x, ponto.y - y)
    contexto.lineTo(ponto.x - x + 0.01, ponto.y - y)
  }
  contexto.stroke()
  const alfa = contexto.getImageData(0, 0, l, a).data
  for (let i = 0; i < mascara.length; i += 1) mascara[i] = (alfa[i * 4 + 3] ?? 0) > 20 ? 1 : 0
  return mascara
}

/**
 * Cobre a área pintada com a textura de um trecho vizinho parecido, corrigindo a luz pela borda.
 * Devolve o recorte anterior (para desfazer) ou null quando não há trecho vizinho para copiar.
 */
export function removerMancha(
  contexto: CanvasRenderingContext2D,
  traco: Ponto[],
  raio: number
): RecorteSalvo | null {
  const { width, height } = contexto.canvas
  const margem = Math.max(6, Math.round(raio * 0.6))
  const xs = traco.map((p) => p.x)
  const ys = traco.map((p) => p.y)
  const x = Math.max(0, Math.floor(Math.min(...xs) - raio - margem))
  const y = Math.max(0, Math.floor(Math.min(...ys) - raio - margem))
  const l = Math.min(width, Math.ceil(Math.max(...xs) + raio + margem)) - x
  const a = Math.min(height, Math.ceil(Math.max(...ys) + raio + margem)) - y
  if (l < 3 || a < 3) return null

  const mascara = criarMascara(traco, raio, x, y, l, a)
  const alvo = contexto.getImageData(x, y, l, a)
  const passo = Math.max(1, Math.round(Math.sqrt((l * a) / 3000)))
  let melhor: { nota: number; fonte: ImageData } | null = null

  for (const distancia of DISTANCIAS) {
    for (let n = 0; n < ANGULOS; n += 1) {
      const angulo = (n / ANGULOS) * Math.PI * 2
      const dx = Math.round(Math.cos(angulo) * l * distancia)
      const dy = Math.round(Math.sin(angulo) * a * distancia)
      if (x + dx < 0 || y + dy < 0 || x + dx + l > width || y + dy + a > height) continue
      const fonte = contexto.getImageData(x + dx, y + dy, l, a)
      let soma = 0
      let quadrados = 0
      let borda = 0
      let dentro = 0
      let somaDentro = 0
      let quadradosDentro = 0
      let sobrepoe = false
      for (let py = 0; py < a && !sobrepoe; py += passo) {
        for (let px = 0; px < l; px += passo) {
          const i = py * l + px
          const j = i * 4
          const luzFonte =
            (fonte.data[j] ?? 0) + (fonte.data[j + 1] ?? 0) + (fonte.data[j + 2] ?? 0)
          if (mascara[i]) {
            const ox = px + dx
            const oy = py + dy
            if (ox >= 0 && oy >= 0 && ox < l && oy < a && mascara[oy * l + ox]) sobrepoe = true
            somaDentro += luzFonte
            quadradosDentro += luzFonte * luzFonte
            dentro += 1
            continue
          }
          const d =
            (alvo.data[j] ?? 0) + (alvo.data[j + 1] ?? 0) + (alvo.data[j + 2] ?? 0) - luzFonte
          soma += d
          quadrados += d * d
          borda += 1
        }
      }
      if (sobrepoe || borda === 0 || dentro === 0) continue
      const variacaoBorda = quadrados / borda - (soma / borda) ** 2
      const variacaoDentro = quadradosDentro / dentro - (somaDentro / dentro) ** 2
      const nota = variacaoBorda + variacaoDentro * 0.5 + Math.abs(soma / borda) * 2
      if (!melhor || nota < melhor.nota) melhor = { nota, fonte }
    }
  }
  if (!melhor) return null

  const anterior = new ImageData(new Uint8ClampedArray(alvo.data), l, a)
  for (let canal = 0; canal < 3; canal += 1) {
    const diferenca = new Float32Array(l * a)
    for (let i = 0; i < diferenca.length; i += 1) {
      diferenca[i] = (alvo.data[i * 4 + canal] ?? 0) - (melhor.fonte.data[i * 4 + canal] ?? 0)
    }
    preencherDiferenca(diferenca, mascara, l, a)
    for (let i = 0; i < diferenca.length; i += 1) {
      if (!mascara[i]) continue
      alvo.data[i * 4 + canal] = (melhor.fonte.data[i * 4 + canal] ?? 0) + (diferenca[i] ?? 0)
    }
  }
  contexto.putImageData(alvo, x, y)
  return { x, y, dados: anterior }
}
