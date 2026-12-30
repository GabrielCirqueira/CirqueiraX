import { EnvioVideoCanceladoError } from '@/features/editor-video/utils/envioVideoEmPartes'
import axios from 'axios'

const TENTATIVAS_MAXIMAS = 60
const ESPERA_BASE_MS = 2000
const ESPERA_MAXIMA_MS = 10_000
const STATUS_TEMPORARIOS = [502, 503, 504]

export function esperar(ms: number, signal: AbortSignal): Promise<void> {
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

export function erroDeConexao(erro: unknown): boolean {
  if (!axios.isAxiosError(erro) || axios.isCancel(erro)) return false
  if (!erro.response) return true
  return STATUS_TEMPORARIOS.includes(erro.response.status)
}

export async function comReconexao<T>(
  operacao: () => Promise<T>,
  signal: AbortSignal,
  aoReconectar: () => void
): Promise<T> {
  for (let tentativa = 1; ; tentativa++) {
    try {
      return await operacao()
    } catch (erro) {
      if (signal.aborted) throw new EnvioVideoCanceladoError()
      if (!erroDeConexao(erro) || tentativa >= TENTATIVAS_MAXIMAS) throw erro
      aoReconectar()
      await esperar(Math.min(ESPERA_MAXIMA_MS, ESPERA_BASE_MS * tentativa), signal)
    }
  }
}
