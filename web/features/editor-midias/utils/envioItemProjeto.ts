import axios from 'axios'
import { concluirItemProjeto, enviarParteItemProjeto, iniciarItemProjeto } from '../api'
import type { TipoItemProjeto } from '../types'

const TENTATIVAS_POR_PARTE = 5
const ESPERA_BASE_MS = 1500
const ESPERA_MAXIMA_MS = 20000
const STATUS_DEFINITIVOS = [401, 403, 404, 409, 413, 422, 507]

export class EnvioItemCanceladoError extends Error {
  constructor() {
    super('Envio cancelado.')
  }
}

export interface OpcoesEnvioItem {
  projetoUuid: string
  itemUuid: string
  tipo: TipoItemProjeto
  arquivo: File
  tipoMime: string
  signal: AbortSignal
  onProgresso: (bytesEnviados: number) => void
}

function esperar(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new EnvioItemCanceladoError())
      return
    }
    const temporizador = window.setTimeout(resolve, ms)
    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(temporizador)
        reject(new EnvioItemCanceladoError())
      },
      { once: true }
    )
  })
}

function foiCancelado(erro: unknown, signal: AbortSignal): boolean {
  return signal.aborted || erro instanceof EnvioItemCanceladoError || axios.isCancel(erro)
}

function erroDefinitivo(erro: unknown): boolean {
  if (!axios.isAxiosError(erro) || !erro.response) return false
  return STATUS_DEFINITIVOS.includes(erro.response.status)
}

export function mensagemDoErroDeEnvio(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    const corpo = erro.response?.data as { error?: string } | undefined
    if (corpo?.error && erro.response?.status !== 500) return corpo.error
    if (erro.response?.status === 413) return 'O servidor recusou o tamanho do arquivo.'
    if (erro.response?.status === 507) return 'Não há espaço livre no servidor.'
    if (!erro.response) return 'Sem conexão com o servidor.'
  }
  return erro instanceof Error && erro.message ? erro.message : 'Falha ao enviar a mídia.'
}

async function enviarParte(
  projetoUuid: string,
  itemUuid: string,
  indice: number,
  parte: Blob,
  signal: AbortSignal
): Promise<void> {
  for (let tentativa = 1; ; tentativa++) {
    try {
      await enviarParteItemProjeto(projetoUuid, itemUuid, indice, parte, signal)
      return
    } catch (erro) {
      if (foiCancelado(erro, signal)) throw new EnvioItemCanceladoError()
      if (erroDefinitivo(erro) || tentativa >= TENTATIVAS_POR_PARTE) throw erro
      await esperar(Math.min(ESPERA_MAXIMA_MS, ESPERA_BASE_MS * 2 ** (tentativa - 1)), signal)
    }
  }
}

export async function enviarItemEmPartes(opcoes: OpcoesEnvioItem): Promise<void> {
  const { projetoUuid, itemUuid, arquivo, signal } = opcoes
  const iniciado = await iniciarItemProjeto(
    projetoUuid,
    {
      uuid: itemUuid,
      tipo: opcoes.tipo,
      nome: arquivo.name,
      tamanhoBytes: arquivo.size,
      tipoMime: opcoes.tipoMime,
      modificadoEmMs: arquivo.lastModified > 0 ? arquivo.lastModified : null,
    },
    signal
  )
  if (iniciado.situacao === 'pronto') {
    opcoes.onProgresso(arquivo.size)
    return
  }

  for (let indice = 0; indice < iniciado.totalPartes; indice++) {
    const inicio = indice * iniciado.tamanhoParteBytes
    const fim = Math.min(arquivo.size, inicio + iniciado.tamanhoParteBytes)
    await enviarParte(projetoUuid, itemUuid, indice, arquivo.slice(inicio, fim), signal)
    opcoes.onProgresso(fim)
  }
  await concluirItemProjeto(projetoUuid, itemUuid, null, signal)
}
