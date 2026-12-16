import type { EntradaFotoRestaurada } from '@/features/editor-imagem/hooks/useLoteImagens'
import type { FotoLote } from '@/features/editor-imagem/types'
import { addToast } from '@/shared/components/ui/toaster'
import { useMountEffect, useUpdateEffect } from '@/shared/hooks'
import { useMemo, useRef, useState } from 'react'
import { useBlocker } from 'react-router-dom'
import {
  baixarArquivoItemProjeto,
  baixarMiniaturaItemProjeto,
  criarProjetoMidias,
  detalharProjetoMidias,
  enviarImagemEditadaProjeto,
  enviarMiniaturaItemProjeto,
  montarUrlArquivoItemProjeto,
  removerImagemEditadaProjeto,
  removerItemProjeto,
  renomearProjetoMidias,
  salvarEstadoProjetoMidias,
} from '../api'
import type {
  EstadoItemProjeto,
  ItemProjetoServidor,
  ResumoSincronizacao,
  TipoItemProjeto,
  VideoLote,
} from '../types'
import {
  EnvioItemCanceladoError,
  enviarItemEmPartes,
  mensagemDoErroDeEnvio,
} from '../utils/envioItemProjeto'
import {
  assinaturaDaFoto,
  assinaturaDoVideo,
  estadoDaFoto,
  estadoDoVideo,
  tipoMimeDoArquivo,
} from '../utils/estadoProjeto'
import type { EntradaVideoRestaurada } from './useLoteVideos'

export const UUID_PROJETO_NOVO = 'novo'
const ENVIOS_SIMULTANEOS = 2
const DOWNLOADS_SIMULTANEOS = 4
const ATRASO_SALVAR_ESTADO_MS = 1500
const ATRASO_NOVA_TENTATIVA_MS = 6000
const MIME_IMAGEM_PADRAO = 'image/jpeg'
const MIME_VIDEO_PADRAO = 'video/mp4'

type SituacaoRegistro = 'novo' | 'enviando' | 'pronto' | 'erro'

interface RegistroItem {
  tipo: TipoItemProjeto
  situacao: SituacaoRegistro
  criado: boolean
  estadoJson: string
  miniaturaEnviada: boolean
  assinaturaEditado: string | null
  bytesEnviados: number
  bytesTotal: number
  controlador: AbortController | null
}

export interface ProgressoCarregamento {
  baixados: number
  total: number
}

export interface ParametrosProjetoMidias {
  uuidRota: string
  fotos: FotoLote[]
  videos: VideoLote[]
  restaurarFotos: (entradas: EntradaFotoRestaurada[]) => void
  restaurarVideos: (entradas: EntradaVideoRestaurada[]) => void
  aoCriarProjeto: (uuid: string) => void
}

function tituloPadrao(): string {
  return `Projeto de ${new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`
}

function registroNovo(tipo: TipoItemProjeto, bytesTotal: number): RegistroItem {
  return {
    tipo,
    situacao: 'novo',
    criado: false,
    estadoJson: '',
    miniaturaEnviada: false,
    assinaturaEditado: null,
    bytesEnviados: 0,
    bytesTotal,
    controlador: null,
  }
}

function registroRestaurado(
  tipo: TipoItemProjeto,
  item: ItemProjetoServidor,
  assinaturaEditado: string | null
): RegistroItem {
  return {
    tipo,
    situacao: 'pronto',
    criado: true,
    estadoJson: JSON.stringify(item.estado),
    miniaturaEnviada: item.possuiMiniatura,
    assinaturaEditado,
    bytesEnviados: item.tamanhoBytes,
    bytesTotal: item.tamanhoBytes,
    controlador: null,
  }
}

function assinaturaDoArquivo(arquivo: File): string {
  return `${arquivo.size}:${arquivo.lastModified}`
}

function criarArquivo(blob: Blob, item: ItemProjetoServidor): File {
  return new File([blob], item.nome, {
    type: blob.type || item.tipoMime,
    lastModified: item.modificadoEmMs ?? Date.now(),
  })
}

async function executarEmLotes<T>(
  itens: T[],
  simultaneos: number,
  tarefa: (item: T, indice: number) => Promise<void>
): Promise<void> {
  let proximo = 0
  const trabalhadores = Array.from({ length: Math.min(simultaneos, itens.length) }, async () => {
    while (proximo < itens.length) {
      const indice = proximo
      proximo += 1
      await tarefa(itens[indice] as T, indice)
    }
  })
  await Promise.all(trabalhadores)
}

export function useProjetoMidias(parametros: ParametrosProjetoMidias) {
  const { uuidRota, fotos, videos } = parametros
  const projetoRef = useRef<string | null>(uuidRota === UUID_PROJETO_NOVO ? null : uuidRota)
  const criandoRef = useRef<Promise<string> | null>(null)
  const tituloRef = useRef<string>(tituloPadrao())
  const registros = useRef(new Map<string, RegistroItem>())
  const fila = useRef<string[]>([])
  const ativos = useRef(0)
  const temporizadorEstado = useRef<number | null>(null)
  const salvandoEstado = useRef(false)
  const falhaEstado = useRef(false)
  const carregandoRef = useRef(uuidRota !== UUID_PROJETO_NOVO)
  const navegandoRef = useRef(false)
  const fotosRef = useRef(fotos)
  const videosRef = useRef(videos)
  const parametrosRef = useRef(parametros)
  fotosRef.current = fotos
  videosRef.current = videos
  parametrosRef.current = parametros

  const [titulo, setTitulo] = useState(tituloRef.current)
  const [carregamento, setCarregamento] = useState<ProgressoCarregamento | null>(
    uuidRota === UUID_PROJETO_NOVO ? null : { baixados: 0, total: 0 }
  )
  const [erroCarregamento, setErroCarregamento] = useState<string | null>(null)
  const [resumo, setResumo] = useState<ResumoSincronizacao>({
    situacao: 'salvo',
    enviando: 0,
    percentual: 0,
    falhas: 0,
  })

  function calcularResumo(): ResumoSincronizacao {
    let enviando = 0
    let falhas = 0
    let bytesEnviados = 0
    let bytesTotal = 0
    for (const registro of registros.current.values()) {
      if (registro.situacao === 'erro') falhas += 1
      if (registro.situacao === 'novo' || registro.situacao === 'enviando') {
        enviando += 1
        bytesEnviados += registro.bytesEnviados
        bytesTotal += registro.bytesTotal
      }
    }
    const percentual = bytesTotal > 0 ? Math.round((bytesEnviados / bytesTotal) * 100) : 0
    let situacao: ResumoSincronizacao['situacao'] = 'salvo'
    if (falhas > 0 || falhaEstado.current) situacao = 'erro'
    else if (enviando > 0) situacao = 'enviando'
    else if (salvandoEstado.current) situacao = 'salvando'
    else if (temporizadorEstado.current !== null) situacao = 'pendente'
    return { situacao, enviando, percentual, falhas }
  }

  function atualizarResumo() {
    const novo = calcularResumo()
    setResumo((atual) =>
      atual.situacao === novo.situacao &&
      atual.enviando === novo.enviando &&
      atual.percentual === novo.percentual &&
      atual.falhas === novo.falhas
        ? atual
        : novo
    )
  }

  const temPendencias = resumo.situacao === 'enviando' || resumo.situacao === 'pendente'
  const pendenciasRef = useRef(temPendencias)
  pendenciasRef.current = temPendencias

  const bloqueador = useBlocker(
    ({ currentLocation, nextLocation }) =>
      pendenciasRef.current &&
      !navegandoRef.current &&
      currentLocation.pathname !== nextLocation.pathname
  )

  useUpdateEffect(() => {
    if (bloqueador.state !== 'blocked') return
    const sair = window.confirm(
      'Ainda há mídias sendo enviadas ao servidor. Se sair agora, elas não serão salvas. Sair mesmo assim?'
    )
    if (sair) bloqueador.proceed()
    else bloqueador.reset()
  }, [bloqueador.state])

  useUpdateEffect(() => {
    if (!temPendencias) return
    const avisarAoSair = (evento: BeforeUnloadEvent) => evento.preventDefault()
    window.addEventListener('beforeunload', avisarAoSair)
    return () => window.removeEventListener('beforeunload', avisarAoSair)
  }, [temPendencias])

  async function garantirProjeto(): Promise<string> {
    if (projetoRef.current) return projetoRef.current
    if (!criandoRef.current) {
      criandoRef.current = criarProjetoMidias(tituloRef.current).then((projeto) => {
        projetoRef.current = projeto.uuid
        navegandoRef.current = true
        parametrosRef.current.aoCriarProjeto(projeto.uuid)
        window.setTimeout(() => {
          navegandoRef.current = false
        }, 500)
        return projeto.uuid
      })
    }
    return criandoRef.current
  }

  function localizar(id: string): { foto: FotoLote | null; video: VideoLote | null } {
    return {
      foto: fotosRef.current.find((foto) => foto.id === id) ?? null,
      video: videosRef.current.find((video) => video.id === id) ?? null,
    }
  }

  async function enviarItem(id: string) {
    const registro = registros.current.get(id)
    const { foto, video } = localizar(id)
    const arquivo = foto ? (foto.arquivoOriginal ?? foto.arquivo) : (video?.arquivo ?? null)
    if (!registro || !arquivo) return
    if (arquivo.size <= 0) {
      registro.situacao = 'erro'
      return
    }

    const controlador = new AbortController()
    registro.controlador = controlador
    registro.situacao = 'enviando'
    registro.bytesTotal = arquivo.size
    registro.bytesEnviados = 0
    try {
      const projetoUuid = await garantirProjeto()
      registro.criado = true
      await enviarItemEmPartes({
        projetoUuid,
        itemUuid: id,
        tipo: registro.tipo,
        arquivo,
        tipoMime: tipoMimeDoArquivo(
          arquivo,
          registro.tipo === 'video' ? MIME_VIDEO_PADRAO : MIME_IMAGEM_PADRAO
        ),
        signal: controlador.signal,
        onProgresso: (bytes) => {
          registro.bytesEnviados = bytes
          atualizarResumo()
        },
      })
      registro.situacao = 'pronto'
      registro.bytesEnviados = arquivo.size
    } catch (erro) {
      if (erro instanceof EnvioItemCanceladoError || controlador.signal.aborted) {
        registros.current.delete(id)
        return
      }
      registro.situacao = 'erro'
      addToast({
        title: `Não foi possível salvar ${arquivo.name}`,
        description: mensagemDoErroDeEnvio(erro),
        color: 'warning',
      })
    } finally {
      registro.controlador = null
    }
  }

  function processarFila() {
    while (ativos.current < ENVIOS_SIMULTANEOS && fila.current.length > 0) {
      const id = fila.current.shift() as string
      if (!registros.current.has(id)) continue
      ativos.current += 1
      void enviarItem(id).finally(() => {
        ativos.current -= 1
        sincronizar()
      })
    }
    atualizarResumo()
  }

  async function sincronizarArquivosEditados() {
    const projetoUuid = projetoRef.current
    if (!projetoUuid) return
    for (const foto of fotosRef.current) {
      const registro = registros.current.get(foto.id)
      if (!registro || registro.situacao !== 'pronto') continue
      const precisaEditado = Boolean(foto.arquivoOriginal)
      const assinatura = precisaEditado ? assinaturaDoArquivo(foto.arquivo) : null
      if (assinatura === registro.assinaturaEditado) continue
      registro.assinaturaEditado = assinatura
      try {
        if (precisaEditado) await enviarImagemEditadaProjeto(projetoUuid, foto.id, foto.arquivo)
        else await removerImagemEditadaProjeto(projetoUuid, foto.id)
      } catch {
        registro.assinaturaEditado = null
        falhaEstado.current = true
        agendarEstado(ATRASO_NOVA_TENTATIVA_MS)
      }
    }
  }

  async function enviarMiniaturas() {
    const projetoUuid = projetoRef.current
    if (!projetoUuid) return
    const candidatos = [
      ...fotosRef.current.map((foto) => ({ id: foto.id, blob: foto.miniaturaBase })),
      ...videosRef.current.map((video) => ({ id: video.id, blob: video.miniatura })),
    ]
    for (const { id, blob } of candidatos) {
      const registro = registros.current.get(id)
      if (!registro || registro.situacao !== 'pronto' || registro.miniaturaEnviada || !blob)
        continue
      registro.miniaturaEnviada = true
      try {
        await enviarMiniaturaItemProjeto(projetoUuid, id, blob)
      } catch {
        registro.miniaturaEnviada = false
      }
    }
  }

  function mudancasDeEstado(): Record<string, EstadoItemProjeto> {
    const mudancas: Record<string, EstadoItemProjeto> = {}
    const candidatos: Array<[string, EstadoItemProjeto]> = [
      ...fotosRef.current
        .filter((foto) => foto.situacao === 'pronta')
        .map((foto): [string, EstadoItemProjeto] => [foto.id, estadoDaFoto(foto)]),
      ...videosRef.current
        .filter((video) => video.situacao === 'pronto')
        .map((video): [string, EstadoItemProjeto] => [video.id, estadoDoVideo(video)]),
    ]
    for (const [id, estado] of candidatos) {
      const registro = registros.current.get(id)
      if (!registro?.criado) continue
      if (JSON.stringify(estado) !== registro.estadoJson) mudancas[id] = estado
    }
    return mudancas
  }

  async function salvarEstadoPendente() {
    temporizadorEstado.current = null
    const projetoUuid = projetoRef.current
    if (!projetoUuid || salvandoEstado.current) {
      atualizarResumo()
      return
    }
    const mudancas = mudancasDeEstado()
    if (Object.keys(mudancas).length === 0) {
      falhaEstado.current = false
      atualizarResumo()
      return
    }
    salvandoEstado.current = true
    atualizarResumo()
    try {
      await salvarEstadoProjetoMidias(projetoUuid, mudancas)
      for (const [id, estado] of Object.entries(mudancas)) {
        const registro = registros.current.get(id)
        if (registro) registro.estadoJson = JSON.stringify(estado)
      }
      falhaEstado.current = false
    } catch {
      falhaEstado.current = true
      agendarEstado(ATRASO_NOVA_TENTATIVA_MS)
    } finally {
      salvandoEstado.current = false
      atualizarResumo()
    }
    if (!falhaEstado.current && Object.keys(mudancasDeEstado()).length > 0) agendarEstado()
  }

  function agendarEstado(atraso = ATRASO_SALVAR_ESTADO_MS) {
    if (temporizadorEstado.current !== null) window.clearTimeout(temporizadorEstado.current)
    temporizadorEstado.current = window.setTimeout(() => void salvarEstadoPendente(), atraso)
    atualizarResumo()
  }

  function sincronizar() {
    if (carregandoRef.current) return
    const presentes = new Set<string>()
    for (const foto of fotosRef.current) {
      presentes.add(foto.id)
      if (registros.current.has(foto.id) || foto.situacao === 'erro') continue
      registros.current.set(
        foto.id,
        registroNovo('imagem', (foto.arquivoOriginal ?? foto.arquivo).size)
      )
      fila.current.push(foto.id)
    }
    for (const video of videosRef.current) {
      presentes.add(video.id)
      if (registros.current.has(video.id) || video.situacao === 'erro' || !video.arquivo) continue
      registros.current.set(video.id, registroNovo('video', video.arquivo.size))
      fila.current.push(video.id)
    }

    for (const [id, registro] of [...registros.current]) {
      if (presentes.has(id)) continue
      registro.controlador?.abort()
      registros.current.delete(id)
      const projetoUuid = projetoRef.current
      if (projetoUuid && registro.criado)
        void removerItemProjeto(projetoUuid, id).catch(() => undefined)
    }

    processarFila()
    void sincronizarArquivosEditados()
    void enviarMiniaturas()
    if (Object.keys(mudancasDeEstado()).length > 0) agendarEstado()
    atualizarResumo()
  }

  const assinatura = useMemo(
    () => [...fotos.map(assinaturaDaFoto), ...videos.map(assinaturaDoVideo)].join('|'),
    [fotos, videos]
  )

  useUpdateEffect(() => {
    sincronizar()
  }, [assinatura])

  async function carregarProjeto(uuid: string) {
    try {
      const detalhe = await detalharProjetoMidias(uuid)
      tituloRef.current = detalhe.titulo
      setTitulo(detalhe.titulo)
      const prontos = detalhe.itens.filter((item) => item.situacao === 'pronto')
      const incompletos = detalhe.itens.filter((item) => item.situacao !== 'pronto')
      for (const item of incompletos)
        void removerItemProjeto(uuid, item.uuid).catch(() => undefined)
      if (incompletos.length > 0) {
        addToast({
          title: `${incompletos.length} mídia(s) não terminaram de ser enviadas`,
          description: 'O envio foi interrompido antes de acabar. Adicione-as de novo.',
          color: 'warning',
        })
      }

      const itensFoto = prontos.filter((item) => item.tipo === 'imagem')
      const itensVideo = prontos.filter((item) => item.tipo === 'video')
      setCarregamento({ baixados: 0, total: itensFoto.length })
      const restauradas: Array<EntradaFotoRestaurada | null> = itensFoto.map(() => null)
      let baixados = 0
      await executarEmLotes(itensFoto, DOWNLOADS_SIMULTANEOS, async (item, indice) => {
        try {
          const atual = criarArquivo(await baixarArquivoItemProjeto(uuid, item.uuid, 'atual'), item)
          const original = item.possuiEditado
            ? criarArquivo(await baixarArquivoItemProjeto(uuid, item.uuid, 'original'), item)
            : undefined
          restauradas[indice] = {
            id: item.uuid,
            nome: item.nome,
            arquivo: atual,
            arquivoOriginal: original,
            estado: item.estado,
          }
          registros.current.set(
            item.uuid,
            registroRestaurado('imagem', item, original ? assinaturaDoArquivo(atual) : null)
          )
        } catch {
          addToast({ title: `Não foi possível abrir ${item.nome}`, color: 'warning' })
        }
        baixados += 1
        setCarregamento({ baixados, total: itensFoto.length })
      })

      const entradasVideo: EntradaVideoRestaurada[] = []
      for (const item of itensVideo) {
        const miniatura = item.possuiMiniatura
          ? await baixarMiniaturaItemProjeto(uuid, item.uuid).catch(() => null)
          : null
        entradasVideo.push({
          id: item.uuid,
          nome: item.nome,
          projetoUuid: uuid,
          tamanhoBytes: item.tamanhoBytes,
          modificadoEmMs: item.modificadoEmMs,
          urlPreview: montarUrlArquivoItemProjeto(uuid, item.uuid),
          miniatura,
          duracaoSegundos: item.estado.duracaoSegundos ?? item.duracaoSegundos ?? 0,
          estado: item.estado,
        })
        registros.current.set(item.uuid, registroRestaurado('video', item, null))
      }

      parametrosRef.current.restaurarVideos(entradasVideo)
      parametrosRef.current.restaurarFotos(
        restauradas.filter((entrada): entrada is EntradaFotoRestaurada => entrada !== null)
      )
    } catch {
      setErroCarregamento('Não foi possível abrir este projeto. Ele pode ter sido apagado.')
    } finally {
      carregandoRef.current = false
      setCarregamento(null)
    }
  }

  useMountEffect(() => {
    if (uuidRota !== UUID_PROJETO_NOVO) void carregarProjeto(uuidRota)
    return () => {
      if (temporizadorEstado.current !== null) window.clearTimeout(temporizadorEstado.current)
      for (const registro of registros.current.values()) registro.controlador?.abort()
    }
  })

  async function renomear(novoTitulo: string) {
    const limpo = novoTitulo.trim()
    if (!limpo || limpo === tituloRef.current) return
    tituloRef.current = limpo
    setTitulo(limpo)
    if (!projetoRef.current) return
    try {
      await renomearProjetoMidias(projetoRef.current, limpo)
    } catch {
      addToast({ title: 'Não foi possível renomear o projeto', color: 'warning' })
    }
  }

  function reenviarFalhas() {
    for (const [id, registro] of registros.current) {
      if (registro.situacao !== 'erro') continue
      registro.situacao = 'novo'
      fila.current.push(id)
    }
    falhaEstado.current = false
    processarFila()
    agendarEstado(0)
  }

  return {
    titulo,
    carregamento,
    erroCarregamento,
    resumo,
    projetoUuid: projetoRef.current,
    renomear,
    reenviarFalhas,
  }
}
