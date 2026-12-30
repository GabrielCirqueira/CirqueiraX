import axios from 'axios'
import {
  concluirEnvioConversao,
  enviarParteConversao,
  iniciarEnvioConversao,
  removerTarefaConversao,
} from '../api'
import type { TarefaConversao } from '../types'

const TENTATIVAS_POR_PARTE = 5
const ESPERA_BASE_MS = 1500
const ESPERA_MAXIMA_MS = 20_000
const STATUS_DEFINITIVOS = [401, 403, 404, 409, 413, 422, 507]
const MIME_PADRAO = 'video/mp4'

export class EnvioConversaoCanceladoError extends Error {
  constructor() {
    super('Envio cancelado.')
  }
}

export interface OpcoesEnvioConversao {
  arquivo: File
  signal: AbortSignal
  aoIniciar: (tarefa: TarefaConversao) => void
  aoProgredir: (bytesEnviados: number) => void
}

function esperar(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new EnvioConversaoCanceladoError())
      return
    }
    const timer = window.setTimeout(resolve, ms)
    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer)
        reject(new EnvioConversaoCanceladoError())
      },
      { once: true }
    )
  })
}

function foiCancelado(erro: unknown, signal: AbortSignal): boolean {
  return signal.aborted || erro instanceof EnvioConversaoCanceladoError || axios.isCancel(erro)
}

function erroDefinitivo(erro: unknown): boolean {
  if (!axios.isAxiosError(erro) || !erro.response) return false
  return STATUS_DEFINITIVOS.includes(erro.response.status)
}

export function extrairMensagemErro(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    const corpo = erro.response?.data as { error?: string } | undefined
    if (corpo?.error && erro.response?.status !== 500) return corpo.error
    if (erro.response?.status === 413) return 'O servidor recusou o tamanho do envio (413).'
    if (erro.response?.status === 507) return 'Não há espaço livre suficiente no servidor.'
    if (!erro.response) return 'Sem conexão com o servidor. Tente novamente.'
  }
  if (erro instanceof Error && erro.message) return erro.message
  return 'Algo deu errado. Tente novamente.'
}

async function enviarParteComRetentativa(
  tarefaId: string,
  indice: number,
  parte: Blob,
  signal: AbortSignal,
  aoProgredir: (bytes: number) => void
): Promise<void> {
  for (let tentativa = 1; ; tentativa++) {
    try {
      await enviarParteConversao(tarefaId, indice, parte, signal, aoProgredir)
      return
    } catch (erro) {
      if (foiCancelado(erro, signal)) throw new EnvioConversaoCanceladoError()
      if (erroDefinitivo(erro) || tentativa >= TENTATIVAS_POR_PARTE) throw erro
      aoProgredir(0)
      await esperar(Math.min(ESPERA_MAXIMA_MS, ESPERA_BASE_MS * 2 ** (tentativa - 1)), signal)
    }
  }
}

export async function enviarArquivoEmPartes(
  opcoes: OpcoesEnvioConversao
): Promise<TarefaConversao> {
  const { arquivo, signal } = opcoes
  let tarefa: TarefaConversao | null = null

  try {
    tarefa = await iniciarEnvioConversao(
      {
        nome: arquivo.name,
        tamanhoBytes: arquivo.size,
        tipoMime: arquivo.type || MIME_PADRAO,
        modificadoEmMs: arquivo.lastModified > 0 ? arquivo.lastModified : null,
      },
      signal
    )
    opcoes.aoIniciar(tarefa)

    const { tamanhoParteBytes, totalPartes } = tarefa
    for (let indice = 0; indice < totalPartes; indice++) {
      const inicio = indice * tamanhoParteBytes
      const parte = arquivo.slice(inicio, Math.min(arquivo.size, inicio + tamanhoParteBytes))
      await enviarParteComRetentativa(tarefa.id, indice, parte, signal, (bytes) =>
        opcoes.aoProgredir(Math.min(arquivo.size, inicio + bytes))
      )
      opcoes.aoProgredir(Math.min(arquivo.size, inicio + parte.size))
    }

    return await concluirEnvioConversao(tarefa.id, signal)
  } catch (erro) {
    if (foiCancelado(erro, signal)) {
      if (tarefa) removerTarefaConversao(tarefa.id).catch(() => undefined)
      throw new EnvioConversaoCanceladoError()
    }
    throw erro
  }
}
