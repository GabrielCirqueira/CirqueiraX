import type { PedidoDownloadResposta } from '../types'

const INTERVALO_CONSULTA_MS = 3000
const FALHAS_SEGUIDAS_MAXIMAS = 40

export class PedidoDownloadExpiradoError extends Error {
  constructor() {
    super('O pedido de download expirou no servidor.')
  }
}

function esperar(ms: number): Promise<void> {
  return new Promise((resolver) => window.setTimeout(resolver, ms))
}

function statusHttp(erro: unknown): number | undefined {
  return (erro as { response?: { status?: number } })?.response?.status
}

export async function aguardarPedidoDownload(
  consultar: (id: string) => Promise<PedidoDownloadResposta>,
  id: string
): Promise<PedidoDownloadResposta> {
  let falhasSeguidas = 0
  while (true) {
    try {
      const pedido = await consultar(id)
      falhasSeguidas = 0
      if (pedido.status === 'concluido') return pedido
      if (pedido.status === 'erro') throw new Error(pedido.erro ?? 'Falha no download do vídeo')
    } catch (erro) {
      if (statusHttp(erro) === 404) throw new PedidoDownloadExpiradoError()
      if (statusHttp(erro) !== undefined && (statusHttp(erro) as number) < 500) throw erro
      if (erro instanceof Error && !('response' in erro) && !('code' in erro)) throw erro
      falhasSeguidas += 1
      if (falhasSeguidas >= FALHAS_SEGUIDAS_MAXIMAS) throw erro
    }
    await esperar(INTERVALO_CONSULTA_MS)
  }
}
