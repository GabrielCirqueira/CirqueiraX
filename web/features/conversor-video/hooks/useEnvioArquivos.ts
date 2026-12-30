import { addToast } from '@/shared/components/ui/toaster'
import { useMountEffect } from '@/shared/hooks'
import { useRef, useState } from 'react'
import type { ArquivoEmEnvio } from '../types'
import { arquivoEhVideo } from '../utils/arquivos'
import {
  EnvioConversaoCanceladoError,
  enviarArquivoEmPartes,
  extrairMensagemErro,
} from '../utils/envioEmPartes'
import { LIMITE_ARQUIVO_BYTES, LIMITE_ARQUIVO_ROTULO } from '../utils/opcoes'
import { useAtualizarTarefasConversao } from './useTarefasConversao'

interface ItemFila {
  chaveLocal: string
  arquivo: File
  controlador: AbortController
}

function gerarChave(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function useEnvioArquivos() {
  const atualizarTarefas = useAtualizarTarefasConversao()
  const [envios, setEnvios] = useState<ArquivoEmEnvio[]>([])
  const filaRef = useRef<ItemFila[]>([])
  const processandoRef = useRef(false)

  useMountEffect(() => () => filaRef.current.forEach((item) => item.controlador.abort()))

  function atualizarEnvio(chaveLocal: string, mudanca: Partial<ArquivoEmEnvio>) {
    setEnvios((atuais) =>
      atuais.map((envio) => (envio.chaveLocal === chaveLocal ? { ...envio, ...mudanca } : envio))
    )
  }

  function removerEnvio(chaveLocal: string) {
    setEnvios((atuais) => atuais.filter((envio) => envio.chaveLocal !== chaveLocal))
  }

  async function enviarItem(item: ItemFila) {
    try {
      await enviarArquivoEmPartes({
        arquivo: item.arquivo,
        signal: item.controlador.signal,
        aoIniciar: (tarefa) => atualizarEnvio(item.chaveLocal, { tarefaId: tarefa.id }),
        aoProgredir: (bytes) => atualizarEnvio(item.chaveLocal, { bytesEnviados: bytes }),
      })
      removerEnvio(item.chaveLocal)
      await atualizarTarefas()
    } catch (erro) {
      if (erro instanceof EnvioConversaoCanceladoError) {
        removerEnvio(item.chaveLocal)
        return
      }
      atualizarEnvio(item.chaveLocal, { erro: extrairMensagemErro(erro) })
    }
  }

  async function processarFila() {
    if (processandoRef.current) return
    processandoRef.current = true
    for (let proximo = filaRef.current[0]; proximo; proximo = filaRef.current[0]) {
      await enviarItem(proximo)
      filaRef.current = filaRef.current.filter((item) => item.chaveLocal !== proximo.chaveLocal)
    }
    processandoRef.current = false
  }

  function adicionar(arquivos: File[]) {
    const aceitos: File[] = []
    for (const arquivo of arquivos) {
      if (!arquivoEhVideo(arquivo)) {
        addToast({
          title: 'Arquivo ignorado',
          description: `${arquivo.name} não é um vídeo.`,
          type: 'warning',
        })
        continue
      }
      if (arquivo.size > LIMITE_ARQUIVO_BYTES) {
        addToast({
          title: 'Arquivo grande demais',
          description: `${arquivo.name} passa do limite de ${LIMITE_ARQUIVO_ROTULO}.`,
          type: 'error',
        })
        continue
      }
      if (arquivo.size === 0) continue
      aceitos.push(arquivo)
    }
    if (aceitos.length === 0) return

    const novos = aceitos.map((arquivo) => ({
      chaveLocal: gerarChave(),
      arquivo,
      controlador: new AbortController(),
    }))
    filaRef.current = [...filaRef.current, ...novos]
    setEnvios((atuais) => [
      ...atuais,
      ...novos.map((item) => ({
        chaveLocal: item.chaveLocal,
        nome: item.arquivo.name,
        tamanhoBytes: item.arquivo.size,
        bytesEnviados: 0,
        inicioEm: Date.now(),
        erro: null,
        tarefaId: null,
      })),
    ])
    processarFila()
  }

  function cancelar(chaveLocal: string) {
    const item = filaRef.current.find((atual) => atual.chaveLocal === chaveLocal)
    if (item) {
      item.controlador.abort()
      filaRef.current = filaRef.current.filter((atual) => atual.chaveLocal !== chaveLocal)
    }
    removerEnvio(chaveLocal)
  }

  return { envios, adicionar, cancelar }
}
