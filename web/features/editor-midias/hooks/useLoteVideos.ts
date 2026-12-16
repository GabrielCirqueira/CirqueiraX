import type { AjustesImagem } from '@/features/editor-imagem/types'
import { AJUSTES_PADRAO_IMAGEM } from '@/features/editor-imagem/utils/ajustesImagem'
import type { AjustesVideo } from '@/features/editor-video/types'
import { AJUSTES_PADRAO_VIDEO } from '@/features/editor-video/utils/filtrosVideo'
import { validarArquivoVideoLocal } from '@/features/editor-video/utils/tempoVideo'
import { detectarDataCaptura } from '@/features/upload-manual/utils/dataCaptura'
import { useMountEffect } from '@/shared/hooks'
import { useRef, useState } from 'react'
import type { EstadoItemProjeto, VideoLote } from '../types'
import { aplicarParcialNoVideo } from '../utils/ajustesComuns'
import { lerInformacoesVideo } from '../utils/leituraVideo'

export const LIMITE_VIDEOS_LOTE = 20
const DURACAO_MINIMA_CORTE_S = 0.5
const EXTENSOES_VIDEO = ['mp4', 'mov', 'webm', 'mkv', 'avi', '3gp', 'm4v']

export interface ResultadoAdicaoVideos {
  adicionados: number
  ignorados: number
  excedentes: number
}

export function ehArquivoDeVideo(arquivo: File): boolean {
  const extensao = arquivo.name.split('.').pop()?.toLowerCase() ?? ''
  return arquivo.type.startsWith('video/') || EXTENSOES_VIDEO.includes(extensao)
}

function chaveArquivo(arquivo: File): string {
  return `${arquivo.name}|${arquivo.size}|${arquivo.lastModified}`
}

export interface EntradaVideoRestaurada {
  id: string
  nome: string
  projetoUuid: string
  tamanhoBytes: number
  modificadoEmMs: number | null
  urlPreview: string
  miniatura: Blob | null
  duracaoSegundos: number
  estado: EstadoItemProjeto
}

function criarVideo(arquivo: File): VideoLote {
  return {
    id: crypto.randomUUID(),
    arquivo,
    origemServidor: null,
    chaveOrigem: chaveArquivo(arquivo),
    nome: arquivo.name,
    urlPreview: URL.createObjectURL(arquivo),
    miniatura: null,
    miniaturaUrl: null,
    duracaoSegundos: 0,
    inicioSegundos: 0,
    fimSegundos: 0,
    ajustes: { ...AJUSTES_PADRAO_VIDEO },
    dataCaptura: detectarDataCaptura(arquivo).data,
    situacao: 'carregando',
    erro: null,
  }
}

export function useLoteVideos() {
  const [videos, setVideos] = useState<VideoLote[]>([])
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set())
  const [focadoId, setFocadoId] = useState<string | null>(null)

  const videosRef = useRef<VideoLote[]>(videos)
  videosRef.current = videos
  const ultimoClicadoRef = useRef<string | null>(null)
  const urlsMiniaturas = useRef(new Set<string>())

  useMountEffect(() => () => {
    for (const video of videosRef.current) URL.revokeObjectURL(video.urlPreview)
    for (const url of urlsMiniaturas.current) URL.revokeObjectURL(url)
    urlsMiniaturas.current.clear()
  })

  function atualizar(id: string, mudar: (video: VideoLote) => VideoLote) {
    setVideos((atuais) => {
      const proximos = atuais.map((video) => (video.id === id ? mudar(video) : video))
      videosRef.current = proximos
      return proximos
    })
  }

  async function preparar(video: VideoLote) {
    try {
      const info = await lerInformacoesVideo(video.urlPreview)
      const miniaturaUrl = info.miniatura ? URL.createObjectURL(info.miniatura) : null
      if (miniaturaUrl) urlsMiniaturas.current.add(miniaturaUrl)
      if (!videosRef.current.some((item) => item.id === video.id)) {
        if (miniaturaUrl) URL.revokeObjectURL(miniaturaUrl)
        return
      }
      atualizar(video.id, (atual) => ({
        ...atual,
        situacao: 'pronto',
        duracaoSegundos: info.duracaoSegundos,
        fimSegundos: info.duracaoSegundos,
        miniatura: info.miniatura,
        miniaturaUrl,
      }))
    } catch (erro) {
      atualizar(video.id, (atual) => ({
        ...atual,
        situacao: 'erro',
        erro: erro instanceof Error ? erro.message : 'Falha ao abrir o vídeo.',
      }))
    }
  }

  function adicionarArquivos(arquivos: File[]): ResultadoAdicaoVideos {
    const existentes = new Set(videosRef.current.map((video) => video.chaveOrigem))
    const candidatos: File[] = []
    let ignorados = 0
    for (const arquivo of arquivos) {
      const chave = chaveArquivo(arquivo)
      if (existentes.has(chave) || validarArquivoVideoLocal(arquivo) !== null) {
        ignorados++
        continue
      }
      existentes.add(chave)
      candidatos.push(arquivo)
    }
    const vagas = Math.max(0, LIMITE_VIDEOS_LOTE - videosRef.current.length)
    const novos = candidatos.slice(0, vagas).map(criarVideo)
    if (novos.length > 0) {
      const todos = [...videosRef.current, ...novos]
      videosRef.current = todos
      setVideos(todos)
      for (const video of novos) void preparar(video)
    }
    return {
      adicionados: novos.length,
      ignorados,
      excedentes: candidatos.length - novos.length,
    }
  }

  function restaurarVideos(entradas: EntradaVideoRestaurada[]) {
    const restaurados = entradas.map((entrada): VideoLote => {
      const miniaturaUrl = entrada.miniatura ? URL.createObjectURL(entrada.miniatura) : null
      if (miniaturaUrl) urlsMiniaturas.current.add(miniaturaUrl)
      const referencia = new File([], entrada.nome, { lastModified: entrada.modificadoEmMs ?? 0 })
      const duracao = entrada.duracaoSegundos
      return {
        id: entrada.id,
        arquivo: null,
        origemServidor: { projetoUuid: entrada.projetoUuid, itemUuid: entrada.id },
        chaveOrigem: `${entrada.nome}|${entrada.tamanhoBytes}|${entrada.modificadoEmMs ?? 0}`,
        nome: entrada.nome,
        urlPreview: entrada.urlPreview,
        miniatura: entrada.miniatura,
        miniaturaUrl,
        duracaoSegundos: duracao,
        inicioSegundos: entrada.estado.inicioSegundos ?? 0,
        fimSegundos: entrada.estado.fimSegundos ?? duracao,
        ajustes: (entrada.estado.ajustes as AjustesVideo | undefined) ?? {
          ...AJUSTES_PADRAO_VIDEO,
        },
        dataCaptura: entrada.estado.dataCaptura ?? detectarDataCaptura(referencia).data,
        situacao: 'pronto',
        erro: null,
      }
    })
    const todos = [...videosRef.current, ...restaurados]
    videosRef.current = todos
    setVideos(todos)
  }

  function remover(ids: string[]) {
    const alvo = new Set(ids)
    for (const video of videosRef.current) {
      if (!alvo.has(video.id)) continue
      URL.revokeObjectURL(video.urlPreview)
      if (video.miniaturaUrl) {
        URL.revokeObjectURL(video.miniaturaUrl)
        urlsMiniaturas.current.delete(video.miniaturaUrl)
      }
    }
    const restantes = videosRef.current.filter((video) => !alvo.has(video.id))
    videosRef.current = restantes
    setVideos(restantes)
    setSelecionados((atuais) => new Set([...atuais].filter((id) => !alvo.has(id))))
    setFocadoId((atual) => (atual && alvo.has(atual) ? null : atual))
  }

  function aplicarParcial(ids: string[], parcial: Partial<AjustesImagem>) {
    const alvo = new Set(ids)
    setVideos((atuais) => {
      const proximos = atuais.map((video) =>
        alvo.has(video.id)
          ? { ...video, ajustes: aplicarParcialNoVideo(video.ajustes, parcial) }
          : video
      )
      videosRef.current = proximos
      return proximos
    })
  }

  function restaurarAjustes(ids: string[]) {
    aplicarParcial(ids, AJUSTES_PADRAO_IMAGEM)
  }

  function copiarAjustes(origem: AjustesVideo, ids: string[]) {
    const alvo = new Set(ids)
    setVideos((atuais) => {
      const proximos = atuais.map((video) =>
        alvo.has(video.id) ? { ...video, ajustes: { ...origem } } : video
      )
      videosRef.current = proximos
      return proximos
    })
  }

  function definirCorte(id: string, inicioSegundos: number, fimSegundos: number) {
    atualizar(id, (video) => {
      const inicio = Math.max(0, Math.min(inicioSegundos, video.duracaoSegundos))
      const fim = Math.max(
        inicio + DURACAO_MINIMA_CORTE_S,
        Math.min(fimSegundos, video.duracaoSegundos)
      )
      return { ...video, inicioSegundos: inicio, fimSegundos: Math.min(fim, video.duracaoSegundos) }
    })
  }

  function definirData(id: string, data: string) {
    atualizar(id, (video) => ({ ...video, dataCaptura: data }))
  }

  function alternarSelecao(id: string, intervalo: boolean) {
    const ancora = ultimoClicadoRef.current
    ultimoClicadoRef.current = id
    setSelecionados((atuais) => {
      const proximos = new Set(atuais)
      if (intervalo && ancora) {
        const ids = videosRef.current.map((video) => video.id)
        const inicio = ids.indexOf(ancora)
        const fim = ids.indexOf(id)
        if (inicio >= 0 && fim >= 0) {
          for (const item of ids.slice(Math.min(inicio, fim), Math.max(inicio, fim) + 1)) {
            proximos.add(item)
          }
          return proximos
        }
      }
      if (proximos.has(id)) proximos.delete(id)
      else proximos.add(id)
      return proximos
    })
  }

  function selecionarTodos() {
    setSelecionados(new Set(videosRef.current.map((video) => video.id)))
  }

  function limparSelecao() {
    setSelecionados(new Set())
  }

  function limparTudo() {
    remover(videosRef.current.map((video) => video.id))
  }

  return {
    videos,
    selecionados,
    focadoId,
    focado: videos.find((video) => video.id === focadoId) ?? null,
    adicionarArquivos,
    restaurarVideos,
    remover,
    aplicarParcial,
    restaurarAjustes,
    copiarAjustes,
    definirCorte,
    definirData,
    alternarSelecao,
    selecionarTodos,
    limparSelecao,
    setFocadoId,
    limparTudo,
  }
}
