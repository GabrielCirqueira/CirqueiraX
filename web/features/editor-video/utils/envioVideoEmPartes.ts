import axios from 'axios'
import {
  cancelarSessaoVideo,
  concluirEnvioVideo,
  enviarParteVideo,
  iniciarSessaoEnvioVideo,
} from '../api'
import type { SessaoEditorVideoServidor } from '../types'

const TENTATIVAS_POR_PARTE = 5
const ESPERA_BASE_MS = 1500
const ESPERA_MAXIMA_MS = 20000

export class EnvioVideoCanceladoError extends Error {
  constructor() {
    super('Envio do vídeo cancelado.')
  }
}

export interface ProgressoParteVideo {
  bytesEnviados: number
  parteAtual: number
  totalPartes: number
}

export interface OpcoesEnvioVideoEmPartes {
  arquivo: File
  signal: AbortSignal
  onProgresso: (progresso: ProgressoParteVideo) => void
}

function esperar(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new EnvioVideoCanceladoError())
      return
    }
    const timer = window.setTimeout(resolve, ms)
    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer)
        reject(new EnvioVideoCanceladoError())
      },
      { once: true }
    )
  })
}

function foiCancelado(erro: unknown, signal: AbortSignal): boolean {
  return signal.aborted || erro instanceof EnvioVideoCanceladoError || axios.isCancel(erro)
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

export function extrairMensagemErroVideo(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    const corpo = erro.response?.data as { error?: string } | undefined
    if (corpo?.error && erro.response?.status !== 500) return corpo.error
    if (erro.response?.status === 413) return 'O servidor recusou o tamanho do envio (413).'
    if (erro.response?.status === 507) return 'Não há espaço livre suficiente no servidor.'
    if (!erro.response) return 'Sem conexão com o servidor. Tente novamente.'
  }
  if (erro instanceof Error && erro.message) return erro.message
  return 'Falha ao processar o vídeo.'
}

async function enviarParteComRetentativa(
  sessaoId: string,
  indice: number,
  parte: Blob,
  signal: AbortSignal,
  onProgresso: (bytes: number) => void
): Promise<void> {
  for (let tentativa = 1; ; tentativa++) {
    try {
      await enviarParteVideo(sessaoId, indice, parte, signal, onProgresso)
      return
    } catch (erro) {
      if (foiCancelado(erro, signal)) throw new EnvioVideoCanceladoError()
      if (erroDefinitivo(erro) || tentativa >= TENTATIVAS_POR_PARTE) throw erro
      onProgresso(0)
      await esperar(Math.min(ESPERA_MAXIMA_MS, ESPERA_BASE_MS * 2 ** (tentativa - 1)), signal)
    }
  }
}

export async function enviarVideoEmPartes(
  opcoes: OpcoesEnvioVideoEmPartes
): Promise<SessaoEditorVideoServidor> {
  const { arquivo, signal } = opcoes
  let sessao: SessaoEditorVideoServidor | null = null

  try {
    sessao = await iniciarSessaoEnvioVideo(
      {
        nome: arquivo.name,
        tamanhoBytes: arquivo.size,
        tipoMime: arquivo.type || 'video/mp4',
        modificadoEmMs: arquivo.lastModified > 0 ? arquivo.lastModified : null,
      },
      signal
    )

    const tamanhoParte = sessao.tamanhoParteBytes
    const totalPartes = sessao.totalPartes
    for (let indice = 0; indice < totalPartes; indice++) {
      const inicio = indice * tamanhoParte
      const parte = arquivo.slice(inicio, Math.min(arquivo.size, inicio + tamanhoParte))
      await enviarParteComRetentativa(sessao.id, indice, parte, signal, (bytes) =>
        opcoes.onProgresso({
          bytesEnviados: Math.min(arquivo.size, inicio + bytes),
          parteAtual: indice + 1,
          totalPartes,
        })
      )
      opcoes.onProgresso({
        bytesEnviados: Math.min(arquivo.size, inicio + parte.size),
        parteAtual: indice + 1,
        totalPartes,
      })
    }

    return await concluirEnvioVideo(sessao.id, signal)
  } catch (erro) {
    if (foiCancelado(erro, signal)) {
      if (sessao) cancelarSessaoVideo(sessao.id).catch(() => undefined)
      throw new EnvioVideoCanceladoError()
    }
    throw erro
  }
}
