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
const DISTANCIAS = [1.05, 1.4, 1.9, 2.6, 3.6]
/** Diferença de cor (por canal) a partir da qual um pixel não é a mesma superfície. */
const LIMITE_COR = 34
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
 * Divide o traço em trechos curtos, para tratar um pedaço pequeno de cada vez. Mantém todos os
 * pontos originais, senão as curvas seriam cortadas e sobraria sujeira nas bordas.
 */
function dividirTraco(traco: Ponto[], comprimento: number): Ponto[][] {
  const primeiro = traco[0]
  if (!primeiro) return []
  const trechos: Ponto[][] = []
  let trecho = [primeiro]
  let andado = 0
  let anterior = primeiro
  for (const atual of traco.slice(1)) {
    const distancia = Math.hypot(atual.x - anterior.x, atual.y - anterior.y)
    const partes = Math.max(1, Math.ceil(distancia / (comprimento / 2)))
    for (let n = 1; n <= partes; n += 1) {
      const ponto = {
        x: anterior.x + ((atual.x - anterior.x) * n) / partes,
        y: anterior.y + ((atual.y - anterior.y) * n) / partes,
      }
      trecho.push(ponto)
      andado += distancia / partes
      if (andado >= comprimento) {
        trechos.push(trecho)
        trecho = [ponto]
        andado = 0
      }
    }
    anterior = atual
  }
  if (trecho.length > 1 || trechos.length === 0) trechos.push(trecho)
  return trechos
}

function caixaDoTraco(traco: Ponto[], folga: number, largura: number, altura: number) {
  const xs = traco.map((p) => p.x)
  const ys = traco.map((p) => p.y)
  const x = Math.max(0, Math.floor(Math.min(...xs) - folga))
  const y = Math.max(0, Math.floor(Math.min(...ys) - folga))
  const l = Math.min(largura, Math.ceil(Math.max(...xs) + folga)) - x
  const a = Math.min(altura, Math.ceil(Math.max(...ys) + folga)) - y
  return { x, y, l, a }
}

function mediana(valores: number[]): number {
  valores.sort((a, b) => a - b)
  return valores[Math.floor(valores.length / 2)] ?? 0
}

interface Pendentes {
  x: number
  y: number
  l: number
  mascara: Uint8Array
}

function estaPendente(pendentes: Pendentes, x: number, y: number): boolean {
  const px = x - pendentes.x
  const py = y - pendentes.y
  if (px < 0 || py < 0 || px >= pendentes.l) return false
  return pendentes.mascara[py * pendentes.l + px] === 1
}

/** Cobre um pedaço do traço com a textura de um trecho próximo da mesma superfície. */
function cobrirPedaco(
  contexto: CanvasRenderingContext2D,
  pedaco: Ponto[],
  raio: number,
  pendentes: Pendentes,
  deslocamento: Ponto | null
): boolean {
  const { width, height } = contexto.canvas
  const margem = Math.max(6, Math.round(raio * 0.6))
  const { x, y, l, a } = caixaDoTraco(pedaco, raio + margem, width, height)
  if (l < 3 || a < 3) return false

  const mascara = criarMascara(pedaco, raio, x, y, l, a)
  const alvo = contexto.getImageData(x, y, l, a)
  const passo = Math.max(1, Math.round(Math.sqrt((l * a) / 2500)))

  // cor da superfície em volta: mediana da borda, que ignora um objeto encostado
  const canais: [number[], number[], number[]] = [[], [], []]
  for (let py = 0; py < a; py += passo) {
    for (let px = 0; px < l; px += passo) {
      const i = py * l + px
      if (mascara[i] || estaPendente(pendentes, x + px, y + py)) continue
      for (let c = 0; c < 3; c += 1) canais[c as 0 | 1 | 2].push(alvo.data[i * 4 + c] ?? 0)
    }
  }
  const superficie = canais.map(mediana) as [number, number, number]
  const distanciaDaSuperficie = (dados: Uint8ClampedArray, i: number) =>
    (Math.abs((dados[i * 4] ?? 0) - superficie[0]) +
      Math.abs((dados[i * 4 + 1] ?? 0) - superficie[1]) +
      Math.abs((dados[i * 4 + 2] ?? 0) - superficie[2])) /
    3

  let melhor: { nota: number; fonte: ImageData } | null = null
  const candidatos: Ponto[] = []
  if (deslocamento) {
    candidatos.push({
      x: Math.min(width - l, Math.max(0, x + deslocamento.x)) - x,
      y: Math.min(height - a, Math.max(0, y + deslocamento.y)) - y,
    })
  } else {
    for (const distancia of DISTANCIAS) {
      for (let n = 0; n < ANGULOS; n += 1) {
        const angulo = (n / ANGULOS) * Math.PI * 2
        candidatos.push({
          x: Math.round(Math.cos(angulo) * l * distancia),
          y: Math.round(Math.sin(angulo) * a * distancia),
        })
      }
    }
  }

  for (const [indice, candidato] of candidatos.entries()) {
    const dx = Math.round(candidato.x)
    const dy = Math.round(candidato.y)
    if (x + dx < 0 || y + dy < 0 || x + dx + l > width || y + dy + a > height) continue
    const fonte = contexto.getImageData(x + dx, y + dy, l, a)
    if (deslocamento) {
      melhor = { nota: 0, fonte }
      break
    }
    let estranhos = 0
    let dentro = 0
    let erro = 0
    let borda = 0
    let invalido = false
    for (let py = 0; py < a && !invalido; py += passo) {
      for (let px = 0; px < l; px += passo) {
        const i = py * l + px
        if (mascara[i]) {
          if (estaPendente(pendentes, x + dx + px, y + dy + py)) invalido = true
          const diferenca = distanciaDaSuperficie(fonte.data, i)
          if (diferenca > LIMITE_COR) estranhos += 1
          erro += diferenca
          dentro += 1
          continue
        }
        if (estaPendente(pendentes, x + px, y + py)) continue
        if (distanciaDaSuperficie(alvo.data, i) > LIMITE_COR) continue
        erro += distanciaDaSuperficie(fonte.data, i)
        borda += 1
      }
    }
    if (invalido || dentro === 0) continue
    // trecho com outra coisa dentro (objeto, tela, moldura) só vale se não houver nenhum limpo
    const nota =
      (estranhos / dentro) * 100000 + erro / (dentro + borda) + Math.floor(indice / ANGULOS) * 0.5
    if (!melhor || nota < melhor.nota) melhor = { nota, fonte }
  }
  if (!melhor) return false

  for (let canal = 0; canal < 3; canal += 1) {
    const diferenca = new Float32Array(l * a)
    const desconhecido = new Uint8Array(mascara)
    for (let i = 0; i < diferenca.length; i += 1) {
      const px = i % l
      const py = Math.floor(i / l)
      // borda que é outro objeto, ou parte ainda suja, não pode "vazar" para dentro
      if (
        estaPendente(pendentes, x + px, y + py) ||
        distanciaDaSuperficie(alvo.data, i) > LIMITE_COR
      ) {
        desconhecido[i] = 1
      }
      diferenca[i] = desconhecido[i]
        ? 0
        : (alvo.data[i * 4 + canal] ?? 0) - (melhor.fonte.data[i * 4 + canal] ?? 0)
    }
    preencherDiferenca(diferenca, desconhecido, l, a)
    for (let i = 0; i < diferenca.length; i += 1) {
      if (!mascara[i]) continue
      alvo.data[i * 4 + canal] = (melhor.fonte.data[i * 4 + canal] ?? 0) + (diferenca[i] ?? 0)
    }
  }
  contexto.putImageData(alvo, x, y)
  return true
}

/**
 * Limpa a área pintada. Sem `deslocamento`, procura sozinho um trecho parecido por perto; com ele,
 * copia do lugar que a pessoa escolheu. Devolve o recorte anterior (para desfazer) ou null.
 */
export function removerMancha(
  contexto: CanvasRenderingContext2D,
  traco: Ponto[],
  raio: number,
  deslocamento: Ponto | null = null
): RecorteSalvo | null {
  const { width, height } = contexto.canvas
  const margem = Math.max(6, Math.round(raio * 0.6))
  const total = caixaDoTraco(traco, raio + margem, width, height)
  if (total.l < 3 || total.a < 3) return null
  const antes = contexto.getImageData(total.x, total.y, total.l, total.a)
  const pendentes: Pendentes = {
    x: total.x,
    y: total.y,
    l: total.l,
    mascara: criarMascara(traco, raio, total.x, total.y, total.l, total.a),
  }

  let cobriu = false
  for (const pedaco of dividirTraco(traco, Math.max(4, raio * 2))) {
    if (!cobrirPedaco(contexto, pedaco, raio, pendentes, deslocamento)) continue
    cobriu = true
    const feito = criarMascara(pedaco, raio, total.x, total.y, total.l, total.a)
    for (let i = 0; i < feito.length; i += 1) if (feito[i]) pendentes.mascara[i] = 0
  }
  return cobriu ? { x: total.x, y: total.y, dados: antes } : null
}
