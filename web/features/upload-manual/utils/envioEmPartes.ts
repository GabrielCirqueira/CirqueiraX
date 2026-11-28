import axios from 'axios'
import { cancelarEnvio, concluirEnvio, consultarEnvio, enviarParte, iniciarEnvio } from '../api'
import type { EnvioServidor, ResultadoUploadMediaItem } from '../types'

const TENTATIVAS_POR_PARTE = 5
const ESPERA_BASE_MS = 1500
const ESPERA_MAXIMA_MS = 20000
const INTERVALO_CONSULTA_MS = 1500
const LIMITE_ESPERA_PROCESSAMENTO_MS = 30 * 60 * 1000

export interface OpcoesEnvioEmPartes {
  arquivo: File
  tipoMime: string
  categoriaId: string | null
  /** Só vai quando a data foi escolhida na tela; senão o servidor detecta sozinho. */
  dataCaptura: string | null
  signal: AbortSignal
  onBytesEnviados: (bytes: number) => void
  onProcessando: () => void
}

export class EnvioCanceladoError extends Error {
  constructor() {
    super('Envio cancelado')
  }
}

function esperar(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new EnvioCanceladoError())
      return
    }
    const timer = window.setTimeout(resolve, ms)
    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer)
        reject(new EnvioCanceladoError())
      },
      { once: true }
    )
  })
}

function foiCancelado(erro: unknown, signal: AbortSignal): boolean {
  return signal.aborted || erro instanceof EnvioCanceladoError || axios.isCancel(erro)
}

function erroDefinitivo(erro: unknown): boolean {
  if (!axios.isAxiosError(erro) || !erro.response) return false
  const status = erro.response.status
  return (
    status === 401 ||
    status === 403 ||
    status === 404 ||
    status === 409 ||
    status === 413 ||
    status === 422 ||
    status === 507
  )
}

export function mensagemDoErro(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    const corpo = erro.response?.data as { error?: string } | undefined
    if (corpo?.error && erro.response?.status !== 500) return corpo.error
    if (erro.response?.status === 413) return 'O servidor recusou o tamanho do pedaço (413).'
    if (!erro.response) return 'Sem conexão com o servidor. Tente de novo.'
  }
  if (erro instanceof Error && erro.message) return erro.message
  return 'Falha ao enviar o arquivo.'
}

/**
 * Manda um pedaço e, se a rede oscilar ou o servidor falhar, tenta de novo com espera crescente.
 * Erros de validação (422, 409...) não são repetidos.
 */
async function enviarParteComNovasTentativas(
  envio: EnvioServidor,
  indice: number,
  parte: Blob,
  signal: AbortSignal,
  onProgresso: (bytes: number) => void
): Promise<void> {
  for (let tentativa = 1; ; tentativa++) {
    try {
      await enviarParte(envio.id, indice, parte, signal, onProgresso)
      return
    } catch (erro) {
      if (foiCancelado(erro, signal)) throw new EnvioCanceladoError()
      if (erroDefinitivo(erro) || tentativa >= TENTATIVAS_POR_PARTE) throw erro
      onProgresso(0)
      await esperar(Math.min(ESPERA_MAXIMA_MS, ESPERA_BASE_MS * 2 ** (tentativa - 1)), signal)
    }
  }
}

async function aguardarProcessamento(id: string, signal: AbortSignal): Promise<EnvioServidor> {
  const limite = Date.now() + LIMITE_ESPERA_PROCESSAMENTO_MS
  while (Date.now() < limite) {
    await esperar(INTERVALO_CONSULTA_MS, signal)
    try {
      const envio = await consultarEnvio(id, signal)
      if (envio.status !== 'processando' && envio.status !== 'recebendo') return envio
    } catch (erro) {
      if (foiCancelado(erro, signal)) throw new EnvioCanceladoError()
      if (erroDefinitivo(erro)) throw erro
    }
  }
  throw new Error(
    'O servidor está demorando para processar. Confira a lista de triagem daqui a pouco.'
  )
}

/**
 * Envia o arquivo em pedaços (16 MB, definido pelo servidor), um de cada vez, e espera o
 * processamento terminar. Cancelar pelo signal apaga o envio no servidor.
 */
export async function enviarEmPartes(
  opcoes: OpcoesEnvioEmPartes
): Promise<ResultadoUploadMediaItem> {
  const { arquivo, signal } = opcoes
  let envio: EnvioServidor | null = null

  try {
    envio = await iniciarEnvio(
      {
        nome: arquivo.name,
        tamanhoBytes: arquivo.size,
        tipoMime: opcoes.tipoMime,
        categoriaId: opcoes.categoriaId,
        modificadoEmMs: arquivo.lastModified > 0 ? arquivo.lastModified : null,
        dataCaptura: opcoes.dataCaptura,
      },
      signal
    )

    const tamanhoParte = envio.tamanhoParteBytes
    for (let indice = 0; indice < envio.totalPartes; indice++) {
      const inicio = indice * tamanhoParte
      const parte = arquivo.slice(inicio, Math.min(arquivo.size, inicio + tamanhoParte))
      await enviarParteComNovasTentativas(envio, indice, parte, signal, (bytes) =>
        opcoes.onBytesEnviados(inicio + bytes)
      )
      opcoes.onBytesEnviados(inicio + parte.size)
    }

    opcoes.onProcessando()
    const concluido = await concluirEnvio(envio.id, signal)
    const final =
      concluido.status === 'processando' ? await aguardarProcessamento(envio.id, signal) : concluido

    if (final.status === 'erro' || !final.mediaItem) {
      throw new Error(final.erro ?? 'O servidor não conseguiu processar o arquivo.')
    }

    return { mediaItem: final.mediaItem, ehDuplicado: final.status === 'duplicado' }
  } catch (erro) {
    if (foiCancelado(erro, signal)) {
      if (envio) cancelarEnvio(envio.id).catch(() => undefined)
      throw new EnvioCanceladoError()
    }
    throw erro
  }
}
