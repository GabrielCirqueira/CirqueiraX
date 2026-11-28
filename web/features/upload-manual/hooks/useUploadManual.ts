import { addToast } from '@/shared/components/ui/toaster'
import { useUpdateEffect } from '@/shared/hooks'
import { useCallback, useRef, useState } from 'react'
import { forcarSincronizacaoGoogleFotos } from '../api'
import type { ItemDuplicadoConfirmacao } from '../components/ModalConfirmarSincronizacaoDuplicado'
import type { ArquivoFilaUpload, ItemUploadEstado, ResumoEnvioFila } from '../types'
import {
  LIMITE_ARQUIVO_BYTES,
  arquivoAceito,
  ehVideo,
  formatarTamanhoBytes,
  mimeDoArquivo,
} from '../utils/arquivosUpload'
import { detectarDataCaptura } from '../utils/dataCaptura'
import { EnvioCanceladoError, enviarEmPartes, mensagemDoErro } from '../utils/envioEmPartes'

const ENVIOS_SIMULTANEOS = 3
const INTERVALO_ATUALIZACAO_PROGRESSO_MS = 300
const JANELA_VELOCIDADE_MS = 8000

const ESTADOS_PARA_ENVIAR: ItemUploadEstado[] = ['pendente', 'erro', 'cancelado']
const ESTADOS_CONCLUIDOS: ItemUploadEstado[] = ['sucesso', 'duplicado']

type AmostraVelocidade = { em: number; bytes: number }

function chaveDoArquivo(arquivo: File): string {
  return `${arquivo.name}|${arquivo.size}|${arquivo.lastModified}`
}

function novoId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

export function podeEnviar(item: ArquivoFilaUpload): boolean {
  return ESTADOS_PARA_ENVIAR.includes(item.status)
}

export function estaConcluido(item: ArquivoFilaUpload): boolean {
  return ESTADOS_CONCLUIDOS.includes(item.status)
}

export function useUploadManual() {
  const [fila, setFila] = useState<ArquivoFilaUpload[]>([])
  const [categoriaPadraoId, setCategoriaPadraoId] = useState<string | null>(null)
  const [estaProcessando, setEstaProcessando] = useState(false)
  const [velocidadeBps, setVelocidadeBps] = useState(0)
  const [itemDuplicadoPendente, setItemDuplicadoPendente] =
    useState<ItemDuplicadoConfirmacao | null>(null)
  const [sincronizandoDuplicado, setSincronizandoDuplicado] = useState(false)

  const filaRef = useRef<ArquivoFilaUpload[]>([])
  filaRef.current = fila
  const controladores = useRef(new Map<string, AbortController>())
  const bytesPorItem = useRef(new Map<string, number>())
  const atualizacaoAgendada = useRef<number | null>(null)
  const amostras = useRef<AmostraVelocidade[]>([])
  const parado = useRef(false)

  useUpdateEffect(() => {
    if (!estaProcessando) return
    const avisarAoSair = (evento: BeforeUnloadEvent) => {
      evento.preventDefault()
    }
    window.addEventListener('beforeunload', avisarAoSair)
    return () => window.removeEventListener('beforeunload', avisarAoSair)
  }, [estaProcessando])

  const atualizarItem = useCallback((id: string, mudancas: Partial<ArquivoFilaUpload>) => {
    setFila((prev) => prev.map((item) => (item.id === id ? { ...item, ...mudancas } : item)))
  }, [])

  const aplicarProgresso = useCallback(() => {
    atualizacaoAgendada.current = null
    const enviados = bytesPorItem.current
    setFila((prev) =>
      prev.map((item) => {
        const bytes = enviados.get(item.id)
        if (bytes === undefined || item.status !== 'enviando') return item
        return {
          ...item,
          bytesEnviados: bytes,
          progresso:
            item.tamanhoBytes > 0 ? Math.min(99, Math.floor((bytes * 100) / item.tamanhoBytes)) : 0,
        }
      })
    )

    const agora = Date.now()
    const total = Array.from(enviados.values()).reduce((soma, bytes) => soma + bytes, 0)
    amostras.current = amostras.current.filter((a) => agora - a.em <= JANELA_VELOCIDADE_MS)
    amostras.current.push({ em: agora, bytes: total })
    const primeira = amostras.current[0]
    if (primeira && agora > primeira.em) {
      setVelocidadeBps(Math.max(0, ((total - primeira.bytes) * 1000) / (agora - primeira.em)))
    }
  }, [])

  const registrarBytes = useCallback(
    (id: string, bytes: number) => {
      bytesPorItem.current.set(id, bytes)
      if (atualizacaoAgendada.current === null) {
        atualizacaoAgendada.current = window.setTimeout(
          aplicarProgresso,
          INTERVALO_ATUALIZACAO_PROGRESSO_MS
        )
      }
    },
    [aplicarProgresso]
  )

  const adicionarArquivos = useCallback(
    (files: FileList | File[]) => {
      const existentes = new Set(filaRef.current.map((item) => chaveDoArquivo(item.file)))
      const recusados: string[] = []
      const grandes: string[] = []
      let repetidos = 0

      const novos: ArquivoFilaUpload[] = []
      for (const file of Array.from(files)) {
        if (!arquivoAceito(file)) {
          recusados.push(file.name)
          continue
        }
        if (file.size > LIMITE_ARQUIVO_BYTES) {
          grandes.push(file.name)
          continue
        }
        const chave = chaveDoArquivo(file)
        if (existentes.has(chave)) {
          repetidos++
          continue
        }
        existentes.add(chave)
        const tipoMime = mimeDoArquivo(file)
        const detectada = detectarDataCaptura(file)
        novos.push({
          id: novoId(),
          file,
          nome: file.name,
          tamanhoBytes: file.size,
          tipoMime,
          tipo: ehVideo(tipoMime) ? 'video' : 'foto',
          previewUrl: URL.createObjectURL(file),
          progresso: 0,
          bytesEnviados: 0,
          status: 'pendente',
          mensagemErro: null,
          ehDuplicado: false,
          categoriaId: categoriaPadraoId,
          mediaItem: null,
          dataCaptura: detectada.data,
          fonteData: detectada.fonte,
        })
      }

      if (novos.length > 0) {
        setFila((prev) => [...prev, ...novos])
        const videos = novos.filter((n) => n.tipo === 'video').length
        addToast({
          title: `${novos.length} arquivo(s) na fila: ${novos.length - videos} foto(s) e ${videos} vídeo(s).`,
          color: 'success',
        })
      }
      if (recusados.length > 0) {
        addToast({
          title: `${recusados.length} arquivo(s) ignorado(s) por não serem foto ou vídeo.`,
          description: recusados.slice(0, 3).join(', '),
          color: 'warning',
        })
      }
      if (grandes.length > 0) {
        addToast({
          title: `${grandes.length} arquivo(s) passam de ${formatarTamanhoBytes(LIMITE_ARQUIVO_BYTES)} e ficaram de fora.`,
          description: grandes.slice(0, 3).join(', '),
          color: 'danger',
        })
      }
      if (repetidos > 0) {
        addToast({ title: `${repetidos} arquivo(s) já estavam na fila.`, color: 'info' })
      }
    },
    [categoriaPadraoId]
  )

  const removerArquivos = useCallback((ids: string[]) => {
    const alvo = new Set(ids)
    setFila((prev) => {
      const mantidos: ArquivoFilaUpload[] = []
      for (const item of prev) {
        if (!alvo.has(item.id) || item.status === 'enviando' || item.status === 'processando') {
          mantidos.push(item)
          continue
        }
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
      }
      return mantidos
    })
  }, [])

  const removerArquivo = useCallback((id: string) => removerArquivos([id]), [removerArquivos])

  const aplicarCategoria = useCallback((ids: string[] | null, categoriaId: string | null) => {
    const alvo = ids === null ? null : new Set(ids)
    setFila((prev) =>
      prev.map((item) =>
        podeEnviar(item) && (alvo === null || alvo.has(item.id)) ? { ...item, categoriaId } : item
      )
    )
  }, [])

  /**
   * Troca a data de captura de arquivos que ainda não foram enviados. Recebe um mapa id → data,
   * para servir tanto a "mesma data para todos" quanto a distribuição de horários.
   */
  const definirDatas = useCallback((datas: Record<string, string>) => {
    setFila((prev) =>
      prev.map((item) => {
        const data = datas[item.id]
        return data && podeEnviar(item) ? { ...item, dataCaptura: data, fonteData: 'manual' } : item
      })
    )
  }, [])

  const atualizarCategoriaItem = useCallback(
    (id: string, categoriaId: string | null) => aplicarCategoria([id], categoriaId),
    [aplicarCategoria]
  )

  const aplicarCategoriaParaSemCategoria = useCallback((categoriaId: string) => {
    setFila((prev) =>
      prev.map((item) => (!item.categoriaId && podeEnviar(item) ? { ...item, categoriaId } : item))
    )
  }, [])

  const limparConcluidos = useCallback(() => {
    removerArquivos(filaRef.current.filter(estaConcluido).map((item) => item.id))
  }, [removerArquivos])

  const enviarItem = useCallback(
    async (id: string): Promise<ItemUploadEstado> => {
      const item = filaRef.current.find((f) => f.id === id)
      if (!item) return 'cancelado'

      const controlador = new AbortController()
      controladores.current.set(id, controlador)
      bytesPorItem.current.set(id, 0)
      atualizarItem(id, { status: 'enviando', progresso: 0, bytesEnviados: 0, mensagemErro: null })

      try {
        const resultado = await enviarEmPartes({
          arquivo: item.file,
          tipoMime: item.tipoMime,
          categoriaId: item.categoriaId,
          dataCaptura: item.fonteData === 'manual' ? item.dataCaptura : null,
          signal: controlador.signal,
          onBytesEnviados: (bytes) => registrarBytes(id, bytes),
          onProcessando: () =>
            atualizarItem(id, {
              status: 'processando',
              progresso: 100,
              bytesEnviados: item.tamanhoBytes,
            }),
        })
        const status: ItemUploadEstado = resultado.ehDuplicado ? 'duplicado' : 'sucesso'
        atualizarItem(id, {
          status,
          progresso: 100,
          bytesEnviados: item.tamanhoBytes,
          ehDuplicado: resultado.ehDuplicado,
          mediaItem: resultado.mediaItem,
        })
        return status
      } catch (erro) {
        if (erro instanceof EnvioCanceladoError) {
          atualizarItem(id, { status: 'cancelado', progresso: 0, bytesEnviados: 0 })
          return 'cancelado'
        }
        atualizarItem(id, {
          status: 'erro',
          progresso: 0,
          bytesEnviados: 0,
          mensagemErro: mensagemDoErro(erro),
        })
        return 'erro'
      } finally {
        controladores.current.delete(id)
        bytesPorItem.current.delete(id)
      }
    },
    [atualizarItem, registrarBytes]
  )

  const enviarItens = useCallback(
    async (ids: string[]) => {
      const filaDeIds = ids.filter((id) => {
        const item = filaRef.current.find((f) => f.id === id)
        return item ? podeEnviar(item) : false
      })
      if (filaDeIds.length === 0) {
        addToast({ title: 'Nenhum arquivo para enviar.', color: 'warning' })
        return
      }

      parado.current = false
      amostras.current = []
      setEstaProcessando(true)
      const contagem: Record<ItemUploadEstado, number> = {
        pendente: 0,
        enviando: 0,
        processando: 0,
        sucesso: 0,
        duplicado: 0,
        erro: 0,
        cancelado: 0,
      }

      const trabalhador = async () => {
        for (;;) {
          const proximo = filaDeIds.shift()
          if (proximo === undefined || parado.current) return
          contagem[await enviarItem(proximo)]++
        }
      }
      await Promise.all(Array.from({ length: ENVIOS_SIMULTANEOS }, trabalhador))

      setEstaProcessando(false)
      setVelocidadeBps(0)

      const partes = [
        contagem.sucesso > 0 ? `${contagem.sucesso} enviado(s)` : null,
        contagem.duplicado > 0
          ? `${contagem.duplicado} já existia(m) e não foram duplicados`
          : null,
        contagem.erro > 0 ? `${contagem.erro} com erro` : null,
        contagem.cancelado > 0 ? `${contagem.cancelado} cancelado(s)` : null,
      ].filter(Boolean)
      if (partes.length > 0) {
        addToast({
          title: `Envio terminado: ${partes.join(', ')}.`,
          color: contagem.erro > 0 ? 'warning' : 'success',
        })
      }
    },
    [enviarItem]
  )

  const enviarTodosPendentes = useCallback(
    () => enviarItens(filaRef.current.filter(podeEnviar).map((item) => item.id)),
    [enviarItens]
  )

  const reenviarItemIndividual = useCallback((id: string) => enviarItens([id]), [enviarItens])

  const cancelarItem = useCallback(
    (id: string) => {
      const controlador = controladores.current.get(id)
      if (controlador) {
        controlador.abort()
        return
      }
      atualizarItem(id, { status: 'cancelado' })
    },
    [atualizarItem]
  )

  const pararTudo = useCallback(() => {
    parado.current = true
    for (const controlador of controladores.current.values()) {
      controlador.abort()
    }
  }, [])

  const abrirConfirmacaoDuplicado = useCallback((confirmacao: ItemDuplicadoConfirmacao) => {
    setItemDuplicadoPendente(confirmacao)
  }, [])

  const fecharConfirmacaoDuplicado = useCallback(() => {
    setItemDuplicadoPendente(null)
  }, [])

  const confirmarSincronizacaoDuplicado = useCallback(
    async (categoriaId?: string) => {
      if (!itemDuplicadoPendente?.mediaItem?.uuid) return

      setSincronizandoDuplicado(true)
      try {
        const itemAtualizado = await forcarSincronizacaoGoogleFotos(
          itemDuplicadoPendente.mediaItem.uuid,
          categoriaId
        )

        setFila((prev) =>
          prev.map((f) =>
            f.mediaItem?.uuid === itemDuplicadoPendente.mediaItem.uuid
              ? { ...f, status: 'sucesso', mediaItem: itemAtualizado }
              : f
          )
        )

        addToast({
          title: `"${itemDuplicadoPendente.nome}" sincronizado com o Google Fotos.`,
          color: 'success',
        })
        setItemDuplicadoPendente(null)
      } catch (error: unknown) {
        addToast({
          title: `Erro ao sincronizar com o Google Fotos: ${mensagemDoErro(error)}`,
          color: 'danger',
        })
      } finally {
        setSincronizandoDuplicado(false)
      }
    },
    [itemDuplicadoPendente]
  )

  const bytesTotais = fila.reduce(
    (soma, item) => soma + (item.status === 'cancelado' ? 0 : item.tamanhoBytes),
    0
  )
  const bytesEnviados = fila.reduce(
    (soma, item) =>
      soma +
      (estaConcluido(item) || item.status === 'processando'
        ? item.tamanhoBytes
        : item.bytesEnviados),
    0
  )
  const bytesEmAndamento = fila
    .filter((item) => item.status === 'enviando' || (estaProcessando && podeEnviar(item)))
    .reduce((soma, item) => soma + item.tamanhoBytes - item.bytesEnviados, 0)
  const resumo: ResumoEnvioFila = {
    total: fila.length,
    bytesTotais,
    bytesEnviados,
    velocidadeBps,
    segundosRestantes:
      estaProcessando && velocidadeBps > 0 ? bytesEmAndamento / velocidadeBps : null,
  }

  return {
    fila,
    resumo,
    estaProcessando,
    categoriaPadraoId,
    itemDuplicadoPendente,
    sincronizandoDuplicado,
    setCategoriaPadraoId,
    adicionarArquivos,
    removerArquivo,
    removerArquivos,
    atualizarCategoriaItem,
    aplicarCategoria,
    aplicarCategoriaParaSemCategoria,
    definirDatas,
    limparConcluidos,
    enviarTodosPendentes,
    enviarItens,
    reenviarItemIndividual,
    cancelarItem,
    pararTudo,
    abrirConfirmacaoDuplicado,
    fecharConfirmacaoDuplicado,
    confirmarSincronizacaoDuplicado,
  }
}
