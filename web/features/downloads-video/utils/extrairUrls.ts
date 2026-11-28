/**
 * Extrai todas as URLs válidas de um bloco de texto livre.
 * Suporta quebras de linha, vírgulas, espaços e pontuações no fim de links.
 */
export function extrairUrlsTexto(texto: string): string[] {
  if (!texto || !texto.trim()) {
    return []
  }

  // Captura qualquer URL http:// ou https://
  const regex = /https?:\/\/[^\s,;"'<>()]+/gi
  const matches = texto.match(regex) || []

  const urlsUnicas = new Set<string>()

  for (const match of matches) {
    // Remove pontuações acidentais no fim da URL (. , ; ! : )
    const urlLimpa = match.replace(/[.,;!:)]+$/, '').trim()
    if (!urlLimpa) continue

    try {
      const parsed = new URL(urlLimpa)
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        urlsUnicas.add(urlLimpa)
      }
    } catch {
      // Ignora URLs malformadas
    }
  }

  return Array.from(urlsUnicas)
}

const PARAMETROS_FACEBOOK_UTEIS = ['v', 'id', 'story_fbid', 'fbid', 'set']
const PADRAO_POST_INSTAGRAM =
  /instagram\.com\/(?:[A-Za-z0-9._]+\/)?(p|reels?|tv)\/([A-Za-z0-9_-]+)/i

/**
 * Deixa o link do Instagram/Facebook no formato canônico (sem ?igsh=, ?mibextid=, m.facebook...),
 * igual ao servidor, para o mesmo post colado duas vezes com parâmetros diferentes entrar uma vez só.
 */
export function normalizarLinkVideo(url: string): string {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.toLowerCase()

    if (host.endsWith('instagram.com')) {
      const post = url.match(PADRAO_POST_INSTAGRAM)
      if (!post) return `${parsed.origin}${parsed.pathname}`
      const tipo = post[1]?.toLowerCase() === 'reels' ? 'reel' : post[1]?.toLowerCase()
      const indice = parsed.searchParams.get('img_index')
      const canonica = `https://www.instagram.com/${tipo}/${post[2]}/`
      return indice ? `${canonica}?img_index=${indice}` : canonica
    }

    if (host.endsWith('facebook.com')) {
      const uteis = new URLSearchParams()
      for (const chave of PARAMETROS_FACEBOOK_UTEIS) {
        const valor = parsed.searchParams.get(chave)
        if (valor) uteis.set(chave, valor)
      }
      const consulta = uteis.toString()
      return `https://www.facebook.com${parsed.pathname}${consulta ? `?${consulta}` : ''}`
    }
  } catch {
    return url
  }
  return url
}

export interface LinksDeVideoExtraidos {
  links: string[]
  ignorados: number
  repetidos: number
}

/**
 * Lê um texto qualquer (por exemplo, uma conversa do WhatsApp copiada) e separa os links de vídeo
 * das redes conhecidas. Links de outros sites são ignorados e o mesmo post só entra uma vez.
 */
export function extrairLinksDeVideo(
  texto: string,
  ehLinkDeVideo: (url: string) => boolean
): LinksDeVideoExtraidos {
  const todos = extrairUrlsTexto(texto)
  const links = new Set<string>()
  let ignorados = 0
  let repetidos = 0

  for (const url of todos) {
    if (!ehLinkDeVideo(url)) {
      ignorados++
      continue
    }
    const normalizado = normalizarLinkVideo(url)
    if (links.has(normalizado)) {
      repetidos++
      continue
    }
    links.add(normalizado)
  }

  return { links: Array.from(links), ignorados, repetidos }
}
