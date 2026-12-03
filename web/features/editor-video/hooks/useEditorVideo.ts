import type { MediaItem } from '@/features/downloads-video/types'
import { addToast } from '@/shared/ui/toaster'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo, useRef, useState } from 'react'
import {
  abrirProjetoEditorVideo,
  cancelarSessaoVideo,
  consultarSessaoVideo,
  iniciarSessaoDeMidiaVideo,
  montarUrlPreviaCorSessao,
  montarUrlStreamOrigemProjeto,
  montarUrlStreamVideo,
  salvarRascunhoProjetoVideo,
  solicitarExportacaoVideo,
} from '../api'
import type {
  AjustesVideo,
  DadosExportacaoVideo,
  DestinoExportacaoVideo,
  EstadoPreviaCorVideo,
  ModoExportacaoVideo,
  OrigemVideoEditor,
  ProgressoUploadVideo,
  ProjetoEditorVideoResumo,
  RelogioVideoControlador,
  RotacaoVideo,
  SessaoEditorVideoServidor,
  SnapshotEdicaoVideo,
  TrechoVideo,
  VelocidadeVideo,
} from '../types'
import { capturarFrameVideoComoPng, gerarMiniaturasFilmstrip } from '../utils/capturaVideo'
import { detectarVideoHdr } from '../utils/corHdrVideo'
import {
  EnvioVideoCanceladoError,
  enviarVideoEmPartes,
  extrairMensagemErroVideo,
} from '../utils/envioVideoEmPartes'
import {
  AJUSTES_PADRAO_VIDEO,
  PRESETS_COR_VIDEO,
  ajustesDoEstilo,
  normalizarAjustesVideo,
} from '../utils/filtrosVideo'
import {
  adicionarNovoTrecho,
  ajustarLimiteTrecho,
  arredondarDecimo,
  calcularDuracaoTotalTrechos,
  converterInputDataParaBackend,
  criarTrechoInicial,
  dividirTrechoNoCursor,
  dividirTrechosEmPartes,
  formatarDataLocalParaInput,
  gerarIdTrecho,
  proximoTempoValidoNosTrechos,
  sugerirDataDeArquivo,
  sugerirDataDeMidia,
  sugerirNomeBaseVideo,
  validarArquivoVideoLocal,
} from '../utils/tempoVideo'
import { CHAVE_PROJETOS_EDITOR_VIDEO } from './useBibliotecaVideosEditor'

const UPLOAD_INICIAL: ProgressoUploadVideo = {
  status: 'ocioso',
  bytesEnviados: 0,
  totalBytes: 0,
  parteAtual: 0,
  totalPartes: 0,
  velocidadeBytesPorSegundo: 0,
  erro: null,
}

const LIMITE_HISTORICO = 40
const PASSO_FRAME_SEGUNDOS = 1 / 30
const INTERVALO_THROTTLE_UPLOAD_MS = 250
const INTERVALO_CONSULTA_PREVIA_COR_MS = 2000
const TOLERANCIA_RETOMADA_SEGUNDOS = 0.05

export function useEditorVideo() {
  const queryClient = useQueryClient()
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const abortUploadRef = useRef<AbortController | null>(null)
  const abortFilmstripRef = useRef<AbortController | null>(null)
  const promessaUploadRef = useRef<Promise<SessaoEditorVideoServidor | null> | null>(null)
  const statusAnteriorRef = useRef<string | null>(null)
  const filmstripDaPreviaCorRef = useRef<string | null>(null)
  const ultimoUpdateUploadRef = useRef(0)
  const inicioUploadMsRef = useRef(0)

  const tempoAtualRef = useRef(0)
  const ouvintesTempoRef = useRef<Set<(tempo: number) => void>>(new Set())
  const rafIdRef = useRef<number | null>(null)

  const relogio = useMemo<RelogioVideoControlador>(
    () => ({
      obterTempo: () => tempoAtualRef.current,
      assinar: (ouvinte) => {
        ouvintesTempoRef.current.add(ouvinte)
        return () => {
          ouvintesTempoRef.current.delete(ouvinte)
        }
      },
      notificar: (tempo) => {
        tempoAtualRef.current = tempo
        for (const ouvinte of ouvintesTempoRef.current) {
          ouvinte(tempo)
        }
      },
    }),
    []
  )

  const [origem, setOrigem] = useState<OrigemVideoEditor | null>(null)
  const [sessaoLocal, setSessaoLocal] = useState<SessaoEditorVideoServidor | null>(null)
  const [upload, setUpload] = useState<ProgressoUploadVideo>(UPLOAD_INICIAL)
  const [carregandoMidia, setCarregandoMidia] = useState(false)

  const [duracaoSegundos, setDuracaoSegundos] = useState(0)
  const [dimensoes, setDimensoes] = useState<{ largura: number; altura: number } | null>(null)
  const [reproduzindo, setReproduzindo] = useState(false)
  const [pularCortes, setPularCortes] = useState(true)
  const [comparandoOriginal, setComparandoOriginal] = useState(false)
  const [hdrDetectadoNoNavegador, setHdrDetectadoNoNavegador] = useState(false)

  const [quadrosFilmstrip, setQuadrosFilmstrip] = useState<string[]>([])
  const [quadroReferencia, setQuadroReferencia] = useState<string | null>(null)

  const [modo, setModoEstado] = useState<ModoExportacaoVideo>('unir')
  const [trechos, setTrechosEstado] = useState<TrechoVideo[]>([])
  const [trechoSelecionadoId, setTrechoSelecionadoId] = useState<string | null>(null)
  const [trechosMarcadosIds, setTrechosMarcadosIds] = useState<string[]>([])
  const [ajustes, setAjustesEstado] = useState<AjustesVideo>(AJUSTES_PADRAO_VIDEO)
  const [projetoAtualUuid, setProjetoAtualUuid] = useState<string | null>(null)
  const [salvandoProjeto, setSalvandoProjeto] = useState(false)
  const [preferenciasExportacao, setPreferenciasExportacao] = useState<{
    destino: DestinoExportacaoVideo
    categoriaId: string | null
    intervaloMinutosClipes: number
  }>({
    destino: 'apenas_baixar',
    categoriaId: null,
    intervaloMinutosClipes: 1,
  })
  const [enviandoExportacao, setEnviandoExportacao] = useState(false)

  const [pilhaDesfazer, setPilhaDesfazer] = useState<SnapshotEdicaoVideo[]>([])
  const [pilhaRefazer, setPilhaRefazer] = useState<SnapshotEdicaoVideo[]>([])

  const estadoRef = useRef({
    trechos,
    ajustes,
    modo,
    duracaoSegundos,
    pularCortes,
    trechoSelecionadoId,
    trechosMarcadosIds,
    origem,
    sessaoLocal,
    projetoAtualUuid,
    preferenciasExportacao,
    urlPreviaCor: null as string | null,
    reproduzindo,
  })
  estadoRef.current = {
    trechos,
    ajustes,
    modo,
    duracaoSegundos,
    pularCortes,
    trechoSelecionadoId,
    trechosMarcadosIds,
    origem,
    sessaoLocal,
    projetoAtualUuid,
    preferenciasExportacao,
    urlPreviaCor: null as string | null,
    reproduzindo,
  }

  const deveAcompanharSessao =
    sessaoLocal !== null &&
    (sessaoLocal.status === 'na_fila' || sessaoLocal.status === 'renderizando')

  const consultaSessao = useQuery({
    queryKey: ['editor-video', 'sessao', sessaoLocal?.id],
    queryFn: ({ signal }) => consultarSessaoVideo(sessaoLocal?.id as string, signal),
    enabled: deveAcompanharSessao,
    refetchInterval: (query) => {
      const status = query.state.data?.status
      if (status === 'concluido' || status === 'erro') return false
      return 1500
    },
  })

  const sessaoAtiva = consultaSessao.data ?? sessaoLocal

  const consultaPreviaCor = useQuery({
    queryKey: ['editor-video', 'previa-cor', sessaoAtiva?.id],
    queryFn: ({ signal }) => consultarSessaoVideo(sessaoAtiva?.id as string, signal),
    enabled: sessaoAtiva?.previaCor?.status === 'gerando',
    refetchInterval: (query) =>
      query.state.data && query.state.data.previaCor?.status !== 'gerando'
        ? false
        : INTERVALO_CONSULTA_PREVIA_COR_MS,
  })

  const previaCor: EstadoPreviaCorVideo | null =
    consultaPreviaCor.data?.previaCor ?? sessaoAtiva?.previaCor ?? null
  const videoHdr = Boolean(sessaoAtiva?.origemHdr) || hdrDetectadoNoNavegador
  const urlPreviaCor =
    sessaoAtiva && previaCor?.status === 'pronta' ? montarUrlPreviaCorSessao(sessaoAtiva.id) : null
  const urlPlayer = urlPreviaCor ?? origem?.urlPreview ?? ''
  estadoRef.current.urlPreviaCor = urlPreviaCor

  if (sessaoAtiva && sessaoAtiva.status !== statusAnteriorRef.current) {
    const anterior = statusAnteriorRef.current
    statusAnteriorRef.current = sessaoAtiva.status
    if (
      (anterior === 'na_fila' || anterior === 'renderizando') &&
      sessaoAtiva.status === 'concluido'
    ) {
      setSessaoLocal(sessaoAtiva)
      if (sessaoAtiva.projetoUuid) {
        setProjetoAtualUuid(sessaoAtiva.projetoUuid)
      }
      queryClient
        .invalidateQueries({ queryKey: CHAVE_PROJETOS_EDITOR_VIDEO })
        .catch(() => undefined)
      if (sessaoAtiva.midiasGeradas.length > 0) {
        queryClient.invalidateQueries({ queryKey: ['media-itens'] }).catch(() => undefined)
      }
      const quantidade = Math.max(
        sessaoAtiva.arquivosGerados.length,
        sessaoAtiva.midiasGeradas.length
      )
      const foiParaBiblioteca = sessaoAtiva.midiasGeradas.length > 0
      addToast({
        title: foiParaBiblioteca
          ? quantidade > 1
            ? `${quantidade} clipes exportados e salvos na biblioteca!`
            : 'Vídeo editado exportado e salvo na biblioteca!'
          : quantidade > 1
            ? `${quantidade} clipes prontos para baixar!`
            : 'Vídeo editado pronto para baixar!',
        color: 'success',
      })
    }
    if ((anterior === 'na_fila' || anterior === 'renderizando') && sessaoAtiva.status === 'erro') {
      setSessaoLocal(sessaoAtiva)
      addToast({
        title: sessaoAtiva.erro ?? 'Falha ao renderizar o vídeo.',
        color: 'danger',
      })
    }
  }

  const registrarHistorico = useCallback(() => {
    const atual = estadoRef.current
    const snapshot: SnapshotEdicaoVideo = {
      trechos: atual.trechos,
      ajustes: atual.ajustes,
      modo: atual.modo,
    }
    setPilhaDesfazer((anterior) => [...anterior.slice(-(LIMITE_HISTORICO - 1)), snapshot])
    setPilhaRefazer([])
  }, [])

  const pararLoopAnimacao = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = null
    }
  }, [])

  const iniciarLoopAnimacao = useCallback(() => {
    pararLoopAnimacao()
    const passo = () => {
      const el = videoRef.current
      if (!el || el.paused || el.ended) {
        rafIdRef.current = null
        return
      }
      const atual = el.currentTime
      relogio.notificar(atual)

      const { pularCortes: pular, trechos: listaTrechos } = estadoRef.current
      if (pular && listaTrechos.length > 0) {
        const verificacao = proximoTempoValidoNosTrechos(listaTrechos, atual)
        if (!verificacao.dentro) {
          if (verificacao.proximoTempo !== null) {
            el.currentTime = verificacao.proximoTempo
            relogio.notificar(verificacao.proximoTempo)
          } else {
            el.pause()
            setReproduzindo(false)
            const primeiro = [...listaTrechos].sort(
              (a, b) => a.inicioSegundos - b.inicioSegundos
            )[0]
            if (primeiro) {
              el.currentTime = primeiro.inicioSegundos
              relogio.notificar(primeiro.inicioSegundos)
            }
            rafIdRef.current = null
            return
          }
        }
      }

      rafIdRef.current = window.requestAnimationFrame(passo)
    }
    rafIdRef.current = window.requestAnimationFrame(passo)
  }, [pararLoopAnimacao, relogio])

  const limparSessaoAnterior = useCallback(() => {
    pararLoopAnimacao()
    abortUploadRef.current?.abort()
    abortUploadRef.current = null
    abortFilmstripRef.current?.abort()
    abortFilmstripRef.current = null
    promessaUploadRef.current = null

    const atual = estadoRef.current
    if (atual.origem?.tipo === 'arquivo' && atual.origem.urlPreview) {
      URL.revokeObjectURL(atual.origem.urlPreview)
    }
    if (
      atual.sessaoLocal &&
      atual.sessaoLocal.status !== 'na_fila' &&
      atual.sessaoLocal.status !== 'renderizando'
    ) {
      cancelarSessaoVideo(atual.sessaoLocal.id).catch(() => undefined)
    }
  }, [pararLoopAnimacao])

  const inicializarDuracaoSeNecessario = useCallback((duracao: number) => {
    if (!Number.isFinite(duracao) || duracao <= 0) return
    const arredondada = arredondarDecimo(duracao)
    setDuracaoSegundos(arredondada)
    setTrechosEstado((atuais) => {
      if (atuais.length > 0) return atuais
      const inicial = criarTrechoInicial(arredondada)
      setTrechoSelecionadoId(inicial.id)
      setTrechosMarcadosIds([])
      return [inicial]
    })
  }, [])

  const carregarFilmstrip = useCallback((url: string) => {
    abortFilmstripRef.current?.abort()
    const controlador = new AbortController()
    abortFilmstripRef.current = controlador
    setQuadrosFilmstrip([])
    setQuadroReferencia(null)

    gerarMiniaturasFilmstrip(url, controlador.signal)
      .then((resultado) => {
        if (controlador.signal.aborted) return
        setQuadrosFilmstrip(resultado.quadros)
        setQuadroReferencia(resultado.quadroReferencia)
      })
      .catch(() => undefined)
  }, [])

  const resetarEdicao = useCallback(() => {
    setDuracaoSegundos(0)
    setDimensoes(null)
    relogio.notificar(0)
    setReproduzindo(false)
    setComparandoOriginal(false)
    setHdrDetectadoNoNavegador(false)
    filmstripDaPreviaCorRef.current = null
    setModoEstado('unir')
    setTrechosEstado([])
    setTrechoSelecionadoId(null)
    setTrechosMarcadosIds([])
    setAjustesEstado(AJUSTES_PADRAO_VIDEO)
    setProjetoAtualUuid(null)
    setPreferenciasExportacao({
      destino: 'apenas_baixar',
      categoriaId: null,
      intervaloMinutosClipes: 1,
    })
    setSessaoLocal(null)
    setPilhaDesfazer([])
    setPilhaRefazer([])
    setQuadrosFilmstrip([])
    setQuadroReferencia(null)
    statusAnteriorRef.current = null
  }, [relogio])

  const enviarArquivoParaServidor = useCallback(
    (arquivo: File): Promise<SessaoEditorVideoServidor | null> => {
      if (promessaUploadRef.current) return promessaUploadRef.current

      const controlador = new AbortController()
      abortUploadRef.current = controlador
      ultimoUpdateUploadRef.current = 0
      inicioUploadMsRef.current = performance.now()
      setUpload({
        status: 'enviando',
        bytesEnviados: 0,
        totalBytes: arquivo.size,
        parteAtual: 1,
        totalPartes: Math.max(1, Math.ceil(arquivo.size / (4 * 1024 * 1024))),
        velocidadeBytesPorSegundo: 0,
        erro: null,
      })

      const promessa = enviarVideoEmPartes({
        arquivo,
        signal: controlador.signal,
        onProgresso: (info) => {
          const agora = performance.now()
          if (
            info.bytesEnviados < arquivo.size &&
            agora - ultimoUpdateUploadRef.current < INTERVALO_THROTTLE_UPLOAD_MS
          ) {
            return
          }
          ultimoUpdateUploadRef.current = agora
          const segundosDecorridos = Math.max(0.2, (agora - inicioUploadMsRef.current) / 1000)
          const velocidade = info.bytesEnviados / segundosDecorridos
          setUpload({
            status: 'enviando',
            bytesEnviados: Math.min(arquivo.size, info.bytesEnviados),
            totalBytes: arquivo.size,
            parteAtual: info.parteAtual,
            totalPartes: info.totalPartes,
            velocidadeBytesPorSegundo: velocidade,
            erro: null,
          })
        },
      })
        .then((sessaoPronta) => {
          setSessaoLocal(sessaoPronta)
          statusAnteriorRef.current = sessaoPronta.status
          setUpload({
            status: 'concluido',
            bytesEnviados: arquivo.size,
            totalBytes: arquivo.size,
            parteAtual: sessaoPronta.totalPartes,
            totalPartes: sessaoPronta.totalPartes,
            velocidadeBytesPorSegundo: 0,
            erro: null,
          })
          if (sessaoPronta.duracaoSegundos && sessaoPronta.duracaoSegundos > 0) {
            inicializarDuracaoSeNecessario(sessaoPronta.duracaoSegundos)
          }
          if (sessaoPronta.largura && sessaoPronta.altura) {
            setDimensoes({ largura: sessaoPronta.largura, altura: sessaoPronta.altura })
          }
          return sessaoPronta
        })
        .catch((erro: unknown) => {
          promessaUploadRef.current = null
          if (erro instanceof EnvioVideoCanceladoError) {
            setUpload(UPLOAD_INICIAL)
            return null
          }
          const mensagem = extrairMensagemErroVideo(erro)
          setUpload((anterior) => ({
            ...anterior,
            status: 'erro',
            velocidadeBytesPorSegundo: 0,
            erro: mensagem,
          }))
          addToast({ title: mensagem, color: 'danger' })
          return null
        })

      promessaUploadRef.current = promessa
      return promessa
    },
    [inicializarDuracaoSeNecessario]
  )

  const cancelarUpload = useCallback(() => {
    abortUploadRef.current?.abort()
    abortUploadRef.current = null
    promessaUploadRef.current = null
    setUpload(UPLOAD_INICIAL)
    setEnviandoExportacao(false)
    addToast({ title: 'Envio cancelado.', color: 'info' })
  }, [])

  const iniciarPreEnvio = useCallback(() => {
    const arquivo = estadoRef.current.origem?.arquivoLocal
    if (!arquivo) return
    void enviarArquivoParaServidor(arquivo)
  }, [enviarArquivoParaServidor])

  const abrirArquivoLocal = useCallback(
    (arquivo: File) => {
      const erroValidacao = validarArquivoVideoLocal(arquivo)
      if (erroValidacao) {
        addToast({ title: erroValidacao, color: 'danger' })
        return
      }

      limparSessaoAnterior()
      resetarEdicao()
      setUpload(UPLOAD_INICIAL)

      const urlPreview = URL.createObjectURL(arquivo)
      setOrigem({
        tipo: 'arquivo',
        nome: arquivo.name,
        tamanhoBytes: arquivo.size,
        tipoMime: arquivo.type || 'video/mp4',
        urlPreview,
        arquivoLocal: arquivo,
        mediaItemOrigem: null,
        projetoUuid: null,
        dataSugeridaIso: sugerirDataDeArquivo(arquivo),
      })

      carregarFilmstrip(urlPreview)
    },
    [carregarFilmstrip, limparSessaoAnterior, resetarEdicao]
  )

  const abrirMidiaExistente = useCallback(
    async (midia: MediaItem) => {
      limparSessaoAnterior()
      resetarEdicao()
      setCarregandoMidia(true)

      try {
        const sessao = await iniciarSessaoDeMidiaVideo(midia.uuid)
        setSessaoLocal(sessao)
        statusAnteriorRef.current = sessao.status
        setUpload({
          status: 'concluido',
          bytesEnviados: sessao.tamanhoBytes,
          totalBytes: sessao.tamanhoBytes,
          parteAtual: sessao.totalPartes,
          totalPartes: sessao.totalPartes,
          velocidadeBytesPorSegundo: 0,
          erro: null,
        })

        const metadata = midia.metadata as Record<string, unknown> | undefined
        const nomeOriginal =
          typeof metadata?.nome_original === 'string' && metadata.nome_original.trim()
            ? metadata.nome_original
            : sessao.nome

        const urlStream = montarUrlStreamVideo(midia.uuid)
        setOrigem({
          tipo: 'midia',
          nome: nomeOriginal,
          tamanhoBytes: sessao.tamanhoBytes,
          tipoMime: 'video/mp4',
          urlPreview: urlStream,
          arquivoLocal: null,
          mediaItemOrigem: midia,
          projetoUuid: null,
          dataSugeridaIso: sugerirDataDeMidia(midia),
        })

        if (sessao.duracaoSegundos && sessao.duracaoSegundos > 0) {
          inicializarDuracaoSeNecessario(sessao.duracaoSegundos)
        }
        if (sessao.largura && sessao.altura) {
          setDimensoes({ largura: sessao.largura, altura: sessao.altura })
        }

        carregarFilmstrip(urlStream)
      } catch (erro) {
        addToast({ title: extrairMensagemErroVideo(erro), color: 'danger' })
      } finally {
        setCarregandoMidia(false)
      }
    },
    [carregarFilmstrip, inicializarDuracaoSeNecessario, limparSessaoAnterior, resetarEdicao]
  )

  const abrirProjetoExistente = useCallback(
    async (projetoResumo: ProjetoEditorVideoResumo) => {
      limparSessaoAnterior()
      resetarEdicao()
      setCarregandoMidia(true)

      try {
        const { sessao, projeto } = await abrirProjetoEditorVideo(projetoResumo.uuid)
        setSessaoLocal(sessao)
        setProjetoAtualUuid(projeto.uuid)
        statusAnteriorRef.current = sessao.status
        setUpload({
          status: 'concluido',
          bytesEnviados: sessao.tamanhoBytes,
          totalBytes: sessao.tamanhoBytes,
          parteAtual: sessao.totalPartes,
          totalPartes: sessao.totalPartes,
          velocidadeBytesPorSegundo: 0,
          erro: null,
        })

        const config = projeto.configuracao
        const ajustesRestaurados = normalizarAjustesVideo(config.ajustes)
        setAjustesEstado(ajustesRestaurados)
        setModoEstado(config.modo === 'separar' ? 'separar' : 'unir')

        const duracao = sessao.duracaoSegundos ?? projeto.duracaoOriginalSegundos
        const trechosConfig = Array.isArray(config.trechos) ? config.trechos : []
        const trechosRestaurados: TrechoVideo[] =
          trechosConfig.length > 0
            ? trechosConfig.map((item) => ({
                id: gerarIdTrecho(),
                inicioSegundos: Math.max(0, Number(item.inicioSegundos) || 0),
                fimSegundos: Math.max(0.2, Number(item.fimSegundos) || duracao || 1),
                nomeArquivo: typeof item.nomeArquivo === 'string' ? item.nomeArquivo : '',
                dataCaptura:
                  typeof item.dataCaptura === 'string' && item.dataCaptura.trim()
                    ? item.dataCaptura.replace(' ', 'T').slice(0, 16)
                    : '',
              }))
            : duracao > 0
              ? [criarTrechoInicial(arredondarDecimo(duracao))]
              : []

        if (duracao > 0) {
          setDuracaoSegundos(arredondarDecimo(duracao))
        }
        setTrechosEstado(trechosRestaurados)
        setTrechoSelecionadoId(trechosRestaurados[0]?.id ?? null)
        setTrechosMarcadosIds([])

        const dataSalva =
          typeof config.dataCaptura === 'string' && config.dataCaptura.trim()
            ? config.dataCaptura.replace(' ', 'T').slice(0, 16)
            : formatarDataLocalParaInput(new Date())

        setPreferenciasExportacao({
          destino: config.destino === 'salvar_biblioteca' ? 'salvar_biblioteca' : 'apenas_baixar',
          categoriaId: typeof config.categoriaId === 'string' ? config.categoriaId : null,
          intervaloMinutosClipes:
            typeof config.intervaloMinutosClipes === 'number' ? config.intervaloMinutosClipes : 1,
        })

        const urlStream = montarUrlStreamOrigemProjeto(projeto.uuid)
        setOrigem({
          tipo: 'projeto',
          nome: projeto.titulo,
          tamanhoBytes: sessao.tamanhoBytes,
          tipoMime: 'video/mp4',
          urlPreview: urlStream,
          arquivoLocal: null,
          mediaItemOrigem: null,
          projetoUuid: projeto.uuid,
          dataSugeridaIso: dataSalva,
        })

        if (sessao.largura && sessao.altura) {
          setDimensoes({ largura: sessao.largura, altura: sessao.altura })
        }

        carregarFilmstrip(urlStream)
        addToast({
          title: 'Projeto carregado com todas as configurações anteriores.',
          color: 'success',
        })
      } catch (erro) {
        addToast({ title: extrairMensagemErroVideo(erro), color: 'danger' })
      } finally {
        setCarregandoMidia(false)
      }
    },
    [carregarFilmstrip, limparSessaoAnterior, resetarEdicao]
  )

  const trocarVideo = useCallback(() => {
    limparSessaoAnterior()
    resetarEdicao()
    setOrigem(null)
    setUpload(UPLOAD_INICIAL)
  }, [limparSessaoAnterior, resetarEdicao])

  const aoCarregarMetadataVideo = useCallback(() => {
    const el = videoRef.current
    if (!el) return
    if (Number.isFinite(el.duration) && el.duration > 0) {
      inicializarDuracaoSeNecessario(el.duration)
    }
    const { ajustes: aj, urlPreviaCor: previaAtual, reproduzindo: tocando } = estadoRef.current
    const tocandoPreviaCor = previaAtual !== null && el.currentSrc.endsWith(previaAtual)
    if (!tocandoPreviaCor && el.videoWidth > 0 && el.videoHeight > 0) {
      setDimensoes({ largura: el.videoWidth, altura: el.videoHeight })
    }
    el.playbackRate = aj.velocidade
    el.muted = aj.mudo
    el.volume = Math.min(1, aj.volume / 100)

    const tempoAnterior = tempoAtualRef.current
    if (
      tempoAnterior > 0 &&
      Math.abs(el.currentTime - tempoAnterior) > TOLERANCIA_RETOMADA_SEGUNDOS
    ) {
      el.currentTime = tempoAnterior
    }
    if (tocando && el.paused) {
      el.play().catch(() => undefined)
    }
    if (tocandoPreviaCor && previaAtual && filmstripDaPreviaCorRef.current !== previaAtual) {
      filmstripDaPreviaCorRef.current = previaAtual
      carregarFilmstrip(previaAtual)
    }
  }, [carregarFilmstrip, inicializarDuracaoSeNecessario])

  const aoCarregarQuadroVideo = useCallback(() => {
    const el = videoRef.current
    if (el && detectarVideoHdr(el)) {
      setHdrDetectadoNoNavegador(true)
    }
  }, [])

  const aoMudarReproducao = useCallback(
    (tocando: boolean) => {
      setReproduzindo(tocando)
      if (tocando) {
        iniciarLoopAnimacao()
        return
      }
      pararLoopAnimacao()
      if (videoRef.current) {
        relogio.notificar(videoRef.current.currentTime)
      }
    },
    [iniciarLoopAnimacao, pararLoopAnimacao, relogio]
  )

  const irParaTempo = useCallback(
    (segundos: number) => {
      const maximo = estadoRef.current.duracaoSegundos
      const limitado = Math.max(0, Math.min(maximo, segundos))
      relogio.notificar(limitado)
      if (videoRef.current) {
        videoRef.current.currentTime = limitado
      }
    },
    [relogio]
  )

  const alternarReproducao = useCallback(() => {
    const el = videoRef.current
    if (!el) return
    if (el.paused) {
      const { pularCortes: pular, trechos: lista } = estadoRef.current
      if (pular && lista.length > 0) {
        const verificacao = proximoTempoValidoNosTrechos(lista, el.currentTime)
        if (!verificacao.dentro) {
          const destino =
            verificacao.proximoTempo ??
            [...lista].sort((a, b) => a.inicioSegundos - b.inicioSegundos)[0]?.inicioSegundos ??
            0
          el.currentTime = destino
          relogio.notificar(destino)
        }
      }
      el.play().catch(() => undefined)
      return
    }
    el.pause()
  }, [relogio])

  const pularSegundos = useCallback(
    (delta: number) => {
      irParaTempo(tempoAtualRef.current + delta)
    },
    [irParaTempo]
  )

  const avancarFrame = useCallback(
    (direcao: -1 | 1) => {
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause()
      }
      irParaTempo(tempoAtualRef.current + direcao * PASSO_FRAME_SEGUNDOS)
    },
    [irParaTempo]
  )

  const aplicarAudioNoPlayer = useCallback((aj: AjustesVideo) => {
    const el = videoRef.current
    if (!el) return
    el.volume = Math.min(1, aj.volume / 100)
    el.muted = aj.mudo
    el.playbackRate = aj.velocidade
  }, [])

  const desfazer = useCallback(() => {
    setPilhaDesfazer((anterior) => {
      if (anterior.length === 0) return anterior
      const ultimo = anterior[anterior.length - 1]
      if (!ultimo) return anterior
      const atual = estadoRef.current
      setPilhaRefazer((refazerAnterior) => [
        ...refazerAnterior.slice(-(LIMITE_HISTORICO - 1)),
        { trechos: atual.trechos, ajustes: atual.ajustes, modo: atual.modo },
      ])
      setTrechosEstado(ultimo.trechos)
      setTrechosMarcadosIds([])
      setTrechoSelecionadoId(ultimo.trechos[0]?.id ?? null)
      setAjustesEstado(ultimo.ajustes)
      setModoEstado(ultimo.modo)
      aplicarAudioNoPlayer(ultimo.ajustes)
      return anterior.slice(0, -1)
    })
  }, [aplicarAudioNoPlayer])

  const refazer = useCallback(() => {
    setPilhaRefazer((anterior) => {
      if (anterior.length === 0) return anterior
      const proximo = anterior[anterior.length - 1]
      if (!proximo) return anterior
      const atual = estadoRef.current
      setPilhaDesfazer((desfazerAnterior) => [
        ...desfazerAnterior.slice(-(LIMITE_HISTORICO - 1)),
        { trechos: atual.trechos, ajustes: atual.ajustes, modo: atual.modo },
      ])
      setTrechosEstado(proximo.trechos)
      setTrechosMarcadosIds([])
      setTrechoSelecionadoId(proximo.trechos[0]?.id ?? null)
      setAjustesEstado(proximo.ajustes)
      setModoEstado(proximo.modo)
      aplicarAudioNoPlayer(proximo.ajustes)
      return anterior.slice(0, -1)
    })
  }, [aplicarAudioNoPlayer])

  const atualizarAjuste = useCallback(
    <K extends keyof AjustesVideo>(chave: K, valor: AjustesVideo[K], salvarNoHistorico = false) => {
      if (salvarNoHistorico) registrarHistorico()
      setAjustesEstado((anterior) => {
        const proximo = { ...anterior, [chave]: valor }
        if (chave === 'pretoEBranco' && valor === true) {
          proximo.sepia = false
        }
        if (chave === 'sepia' && valor === true) {
          proximo.pretoEBranco = false
        }
        return proximo
      })

      const el = videoRef.current
      if (!el) return
      if (chave === 'volume' && typeof valor === 'number') {
        el.volume = Math.min(1, valor / 100)
      }
      if (chave === 'mudo' && typeof valor === 'boolean') {
        el.muted = valor
      }
      if (chave === 'velocidade' && typeof valor === 'number') {
        el.playbackRate = valor
      }
    },
    [registrarHistorico]
  )

  const aplicarPresetCor = useCallback(
    (presetId: string, intensidade?: number, salvarNoHistorico = true) => {
      const preset = PRESETS_COR_VIDEO.find((item) => item.id === presetId)
      if (!preset) return
      if (salvarNoHistorico) registrarHistorico()
      const ajustesEstilo = ajustesDoEstilo(preset, intensidade)
      setAjustesEstado((anterior) => ({ ...anterior, ...ajustesEstilo }))
    },
    [registrarHistorico]
  )

  const girarVideo90 = useCallback(() => {
    const proxima = ((estadoRef.current.ajustes.rotacao + 90) % 360) as RotacaoVideo
    atualizarAjuste('rotacao', proxima, true)
  }, [atualizarAjuste])

  const restaurarAjustes = useCallback(() => {
    registrarHistorico()
    setAjustesEstado(AJUSTES_PADRAO_VIDEO)
    aplicarAudioNoPlayer(AJUSTES_PADRAO_VIDEO)
  }, [aplicarAudioNoPlayer, registrarHistorico])

  const alterarModo = useCallback(
    (novoModo: ModoExportacaoVideo) => {
      if (novoModo === estadoRef.current.modo) return
      registrarHistorico()
      setModoEstado(novoModo)
    },
    [registrarHistorico]
  )

  const selecionarTrecho = useCallback((id: string) => {
    setTrechoSelecionadoId(id)
  }, [])

  const alternarMarcacaoTrecho = useCallback((id: string) => {
    setTrechoSelecionadoId(id)
    setTrechosMarcadosIds((atuais) =>
      atuais.includes(id) ? atuais.filter((item) => item !== id) : [...atuais, id]
    )
  }, [])

  const limparMarcacoesTrechos = useCallback(() => {
    setTrechosMarcadosIds([])
  }, [])

  const dividirNoCursor = useCallback(() => {
    const resultado = dividirTrechoNoCursor(estadoRef.current.trechos, tempoAtualRef.current)
    if (!resultado.novoSelecionadoId) {
      addToast({ title: 'Posicione o cursor dentro de um trecho para dividir.', color: 'info' })
      return
    }
    registrarHistorico()
    setTrechosEstado(resultado.trechos)
    setTrechoSelecionadoId(resultado.novoSelecionadoId)
  }, [registrarHistorico])

  const dividirEmPartes = useCallback(
    (segundosPorParte: number) => {
      const resultado = dividirTrechosEmPartes(estadoRef.current.trechos, segundosPorParte)
      if (resultado.excedeuLimite) {
        addToast({
          title: `Daria ${resultado.totalPartes} partes, e o máximo é 30. Escolha um tempo maior.`,
          color: 'info',
        })
        return
      }
      if (resultado.totalPartes <= 1) {
        addToast({ title: 'O vídeo já cabe em uma parte desse tamanho.', color: 'info' })
        return
      }
      registrarHistorico()
      setTrechosEstado(resultado.trechos)
      setTrechoSelecionadoId(resultado.trechos[0]?.id ?? null)
      setTrechosMarcadosIds([])
      if (estadoRef.current.modo !== 'separar') setModoEstado('separar')
      addToast({
        title: `Dividido em ${resultado.totalPartes} partes de até ${segundosPorParte}s`,
        description: 'O modo Picotar foi ligado: cada parte vira um arquivo.',
        color: 'success',
      })
    },
    [registrarHistorico]
  )

  const adicionarTrecho = useCallback(() => {
    const resultado = adicionarNovoTrecho(
      estadoRef.current.trechos,
      estadoRef.current.duracaoSegundos,
      tempoAtualRef.current
    )
    if (!resultado.novoId) {
      addToast({ title: 'Limite máximo de 30 trechos atingido.', color: 'info' })
      return
    }
    registrarHistorico()
    setTrechosEstado(resultado.trechos)
    setTrechoSelecionadoId(resultado.novoId)
  }, [registrarHistorico])

  const duplicarTrecho = useCallback(
    (trechoId: string) => {
      if (estadoRef.current.trechos.length >= 30) {
        addToast({ title: 'Limite máximo de 30 trechos atingido.', color: 'info' })
        return
      }
      const alvo = estadoRef.current.trechos.find((item) => item.id === trechoId)
      if (!alvo) return
      registrarHistorico()
      const copia: TrechoVideo = {
        ...alvo,
        id: gerarIdTrecho(),
        nomeArquivo: alvo.nomeArquivo ? `${alvo.nomeArquivo}_copia` : '',
      }
      setTrechosEstado((atuais) => [...atuais, copia])
      setTrechoSelecionadoId(copia.id)
    },
    [registrarHistorico]
  )

  const removerListaTrechos = useCallback(
    (idsParaRemover: string[]) => {
      const conjunto = new Set(idsParaRemover)
      const listaAtual = estadoRef.current.trechos
      if (conjunto.size === 0) return

      const restantes = listaAtual.filter((item) => !conjunto.has(item.id))
      if (restantes.length === 0) {
        addToast({
          title: 'É preciso manter pelo menos 1 trecho no vídeo.',
          color: 'warning',
        })
        return
      }

      registrarHistorico()
      setTrechosEstado(restantes)
      setTrechosMarcadosIds((atuais) => atuais.filter((id) => !conjunto.has(id)))
      const selecionadoAtual = estadoRef.current.trechoSelecionadoId
      if (!selecionadoAtual || conjunto.has(selecionadoAtual)) {
        setTrechoSelecionadoId(restantes[0]?.id ?? null)
      }
    },
    [registrarHistorico]
  )

  const removerTrecho = useCallback(
    (trechoId: string) => {
      removerListaTrechos([trechoId])
    },
    [removerListaTrechos]
  )

  const removerTrechosSelecionados = useCallback(() => {
    const marcados = estadoRef.current.trechosMarcadosIds
    if (marcados.length > 0) {
      removerListaTrechos(marcados)
      return
    }
    if (estadoRef.current.trechoSelecionadoId) {
      removerListaTrechos([estadoRef.current.trechoSelecionadoId])
    }
  }, [removerListaTrechos])

  const alterarLimiteTrecho = useCallback(
    (trechoId: string, campo: 'inicioSegundos' | 'fimSegundos', valorSegundos: number) => {
      setTrechosEstado((atuais) =>
        ajustarLimiteTrecho(
          atuais,
          trechoId,
          campo,
          valorSegundos,
          estadoRef.current.duracaoSegundos
        )
      )
    },
    []
  )

  const atualizarDadosTrecho = useCallback(
    (trechoId: string, alteracao: Partial<Pick<TrechoVideo, 'nomeArquivo' | 'dataCaptura'>>) => {
      setTrechosEstado((atuais) =>
        atuais.map((item) => (item.id === trechoId ? { ...item, ...alteracao } : item))
      )
    },
    []
  )

  const marcarInicioNoCursor = useCallback(() => {
    const alvoId = estadoRef.current.trechoSelecionadoId ?? estadoRef.current.trechos[0]?.id
    if (!alvoId) return
    registrarHistorico()
    alterarLimiteTrecho(alvoId, 'inicioSegundos', tempoAtualRef.current)
  }, [alterarLimiteTrecho, registrarHistorico])

  const marcarFimNoCursor = useCallback(() => {
    const alvoId = estadoRef.current.trechoSelecionadoId ?? estadoRef.current.trechos[0]?.id
    if (!alvoId) return
    registrarHistorico()
    alterarLimiteTrecho(alvoId, 'fimSegundos', tempoAtualRef.current)
  }, [alterarLimiteTrecho, registrarHistorico])

  const restaurarTrechos = useCallback(() => {
    const duracao = estadoRef.current.duracaoSegundos
    if (duracao <= 0) return
    registrarHistorico()
    const inicial = criarTrechoInicial(duracao)
    setTrechosEstado([inicial])
    setTrechoSelecionadoId(inicial.id)
    setTrechosMarcadosIds([])
  }, [registrarHistorico])

  const reproduzirTrecho = useCallback(
    (trecho: TrechoVideo) => {
      setTrechoSelecionadoId(trecho.id)
      irParaTempo(trecho.inicioSegundos)
      videoRef.current?.play().catch(() => undefined)
    },
    [irParaTempo]
  )

  const capturarFrameAtual = useCallback(() => {
    const el = videoRef.current
    const orig = estadoRef.current.origem
    if (!el || !orig) return
    const ok = capturarFrameVideoComoPng(el, estadoRef.current.ajustes, orig.nome)
    if (ok) {
      addToast({ title: 'Frame salvo em PNG com os ajustes aplicados.', color: 'success' })
      return
    }
    addToast({ title: 'Não foi possível capturar o frame atual.', color: 'danger' })
  }, [])

  const alterarVelocidade = useCallback(
    (velocidade: VelocidadeVideo) => {
      atualizarAjuste('velocidade', velocidade, true)
    },
    [atualizarAjuste]
  )

  const moverTrecho = useCallback(
    (trechoId: string, direcao: -1 | 1) => {
      const lista = estadoRef.current.trechos
      const indice = lista.findIndex((item) => item.id === trechoId)
      const destino = indice + direcao
      if (indice < 0 || destino < 0 || destino >= lista.length) return
      registrarHistorico()
      setTrechosEstado((atuais) => {
        const copia = [...atuais]
        const [item] = copia.splice(indice, 1)
        if (!item) return atuais
        copia.splice(destino, 0, item)
        return copia
      })
    },
    [registrarHistorico]
  )

  const salvarProjetoAtual = useCallback(async () => {
    const atual = estadoRef.current
    if (!atual.origem || atual.trechos.length === 0) return

    setSalvandoProjeto(true)
    try {
      let sessaoPronta = sessaoAtiva
      if (!sessaoPronta && atual.origem.arquivoLocal) {
        sessaoPronta = await enviarArquivoParaServidor(atual.origem.arquivoLocal)
      }
      if (!sessaoPronta) return

      const salvo = await salvarRascunhoProjetoVideo(sessaoPronta.id, {
        modo: atual.modo,
        titulo: sugerirNomeBaseVideo(atual.origem.nome),
        projetoUuid: atual.projetoAtualUuid,
        dataCaptura: converterInputDataParaBackend(atual.origem.dataSugeridaIso),
        intervaloMinutosClipes: atual.preferenciasExportacao.intervaloMinutosClipes,
        trechos: atual.trechos.map((trecho) => ({
          inicioSegundos: trecho.inicioSegundos,
          fimSegundos: trecho.fimSegundos,
          nomeArquivo: trecho.nomeArquivo.trim() || null,
          dataCaptura: converterInputDataParaBackend(trecho.dataCaptura),
        })),
        ajustes: atual.ajustes,
      })

      setProjetoAtualUuid(salvo.uuid)
      queryClient
        .invalidateQueries({ queryKey: CHAVE_PROJETOS_EDITOR_VIDEO })
        .catch(() => undefined)
      addToast({
        title: 'Projeto salvo! Você pode voltar e reeditar quando quiser.',
        color: 'success',
      })
    } catch (erro) {
      addToast({ title: extrairMensagemErroVideo(erro), color: 'danger' })
    } finally {
      setSalvandoProjeto(false)
    }
  }, [enviarArquivoParaServidor, queryClient, sessaoAtiva])

  const exportarVideo = useCallback(
    async (dados: DadosExportacaoVideo) => {
      const atual = estadoRef.current
      if (!atual.origem || atual.trechos.length === 0) return

      const ajustesExportacao: AjustesVideo = {
        ...atual.ajustes,
        resolucaoSaida: dados.resolucaoSaida,
        qualidadeSaida: dados.qualidadeSaida,
      }
      setAjustesEstado(ajustesExportacao)
      setPreferenciasExportacao({
        destino: dados.destino,
        categoriaId: dados.categoriaId,
        intervaloMinutosClipes: dados.intervaloMinutosClipes,
      })

      setEnviandoExportacao(true)
      try {
        let sessaoPronta = sessaoAtiva
        if (!sessaoPronta && atual.origem.arquivoLocal) {
          sessaoPronta = await enviarArquivoParaServidor(atual.origem.arquivoLocal)
        }
        if (!sessaoPronta) return

        const resposta = await solicitarExportacaoVideo(sessaoPronta.id, {
          modo: dados.modo,
          destino: dados.destino,
          projetoUuid: atual.projetoAtualUuid,
          nomeBase: dados.nomeBase,
          categoriaId: dados.destino === 'salvar_biblioteca' ? dados.categoriaId : null,
          dataCaptura: converterInputDataParaBackend(dados.dataCaptura),
          intervaloMinutosClipes: dados.intervaloMinutosClipes,
          trechos: atual.trechos.map((trecho) => ({
            inicioSegundos: trecho.inicioSegundos,
            fimSegundos: trecho.fimSegundos,
            nomeArquivo: trecho.nomeArquivo.trim() || null,
            dataCaptura: converterInputDataParaBackend(trecho.dataCaptura),
          })),
          ajustes: ajustesExportacao,
        })

        setSessaoLocal(resposta)
        statusAnteriorRef.current = resposta.status
        queryClient.setQueryData(['editor-video', 'sessao', resposta.id], resposta)
      } catch (erro) {
        addToast({ title: extrairMensagemErroVideo(erro), color: 'danger' })
      } finally {
        setEnviandoExportacao(false)
      }
    },
    [enviarArquivoParaServidor, queryClient, sessaoAtiva]
  )

  const duracaoFinalSegundos = useMemo(
    () => calcularDuracaoTotalTrechos(trechos, ajustes.velocidade),
    [trechos, ajustes.velocidade]
  )

  return {
    videoRef,
    relogio,
    origem,
    sessaoAtiva,
    projetoAtualUuid,
    salvandoProjeto,
    preferenciasExportacao,
    upload,
    carregandoMidia,
    duracaoSegundos,
    duracaoFinalSegundos,
    dimensoes,
    reproduzindo,
    pularCortes,
    comparandoOriginal,
    videoHdr,
    previaCor,
    urlPlayer,
    quadrosFilmstrip,
    quadroReferencia,
    modo,
    trechos,
    trechoSelecionadoId,
    trechosMarcadosIds,
    ajustes,
    enviandoExportacao,
    podeDesfazer: pilhaDesfazer.length > 0,
    podeRefazer: pilhaRefazer.length > 0,
    setPularCortes,
    setComparandoOriginal,
    selecionarTrecho,
    alternarMarcacaoTrecho,
    limparMarcacoesTrechos,
    registrarHistorico,
    abrirArquivoLocal,
    abrirMidiaExistente,
    abrirProjetoExistente,
    salvarProjetoAtual,
    trocarVideo,
    iniciarPreEnvio,
    cancelarUpload,
    aoCarregarMetadataVideo,
    aoCarregarQuadroVideo,
    aoMudarReproducao,
    irParaTempo,
    alternarReproducao,
    pularSegundos,
    avancarFrame,
    desfazer,
    refazer,
    atualizarAjuste,
    alterarVelocidade,
    aplicarPresetCor,
    girarVideo90,
    restaurarAjustes,
    alterarModo,
    dividirNoCursor,
    dividirEmPartes,
    adicionarTrecho,
    duplicarTrecho,
    moverTrecho,
    removerTrecho,
    removerTrechosSelecionados,
    alterarLimiteTrecho,
    atualizarDadosTrecho,
    marcarInicioNoCursor,
    marcarFimNoCursor,
    restaurarTrechos,
    reproduzirTrecho,
    capturarFrameAtual,
    exportarVideo,
  }
}
