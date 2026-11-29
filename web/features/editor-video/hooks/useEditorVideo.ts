import type { MediaItem } from '@/features/downloads-video/types'
import { addToast } from '@/shared/ui/toaster'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import {
  cancelarSessaoVideo,
  consultarSessaoVideo,
  iniciarSessaoDeMidiaVideo,
  montarUrlStreamVideo,
  solicitarExportacaoVideo,
} from '../api'
import type {
  AjustesVideo,
  DadosExportacaoVideo,
  ModoExportacaoVideo,
  OrigemVideoEditor,
  ProgressoUploadVideo,
  RotacaoVideo,
  SessaoEditorVideoServidor,
  TrechoVideo,
  VelocidadeVideo,
} from '../types'
import {
  EnvioVideoCanceladoError,
  enviarVideoEmPartes,
  extrairMensagemErroVideo,
} from '../utils/envioVideoEmPartes'
import { AJUSTES_PADRAO_VIDEO, PRESETS_COR_VIDEO } from '../utils/filtrosVideo'
import {
  adicionarNovoTrecho,
  ajustarLimiteTrecho,
  arredondarDecimo,
  calcularDuracaoTotalTrechos,
  converterInputDataParaBackend,
  criarTrechoInicial,
  dividirTrechoNoCursor,
  gerarIdTrecho,
  proximoTempoValidoNosTrechos,
  sugerirDataDeArquivo,
  sugerirDataDeMidia,
  validarArquivoVideoLocal,
} from '../utils/tempoVideo'

const UPLOAD_INICIAL: ProgressoUploadVideo = {
  status: 'ocioso',
  bytesEnviados: 0,
  totalBytes: 0,
  erro: null,
}

export function useEditorVideo() {
  const queryClient = useQueryClient()
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const abortUploadRef = useRef<AbortController | null>(null)
  const promessaUploadRef = useRef<Promise<SessaoEditorVideoServidor | null> | null>(null)
  const statusAnteriorRef = useRef<string | null>(null)

  const [origem, setOrigem] = useState<OrigemVideoEditor | null>(null)
  const [sessaoLocal, setSessaoLocal] = useState<SessaoEditorVideoServidor | null>(null)
  const [upload, setUpload] = useState<ProgressoUploadVideo>(UPLOAD_INICIAL)
  const [carregandoMidia, setCarregandoMidia] = useState(false)

  const [duracaoSegundos, setDuracaoSegundos] = useState(0)
  const [dimensoes, setDimensoes] = useState<{ largura: number; altura: number } | null>(null)
  const [tempoAtual, setTempoAtual] = useState(0)
  const [reproduzindo, setReproduzindo] = useState(false)
  const [pularCortes, setPularCortes] = useState(true)
  const [comparandoOriginal, setComparandoOriginal] = useState(false)

  const [modo, setModo] = useState<ModoExportacaoVideo>('unir')
  const [trechos, setTrechos] = useState<TrechoVideo[]>([])
  const [trechoSelecionadoId, setTrechoSelecionadoId] = useState<string | null>(null)
  const [ajustes, setAjustes] = useState<AjustesVideo>(AJUSTES_PADRAO_VIDEO)
  const [enviandoExportacao, setEnviandoExportacao] = useState(false)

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

  if (sessaoAtiva && sessaoAtiva.status !== statusAnteriorRef.current) {
    const anterior = statusAnteriorRef.current
    statusAnteriorRef.current = sessaoAtiva.status
    if (
      (anterior === 'na_fila' || anterior === 'renderizando') &&
      sessaoAtiva.status === 'concluido'
    ) {
      setSessaoLocal(sessaoAtiva)
      queryClient.invalidateQueries({ queryKey: ['media-itens'] }).catch(() => undefined)
      const quantidade = sessaoAtiva.midiasGeradas.length
      addToast({
        title:
          quantidade > 1
            ? `${quantidade} clipes exportados e salvos com sucesso.`
            : 'Vídeo editado exportado e salvo com sucesso.',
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

  function limparEstadoSessaoAnterior() {
    abortUploadRef.current?.abort()
    abortUploadRef.current = null
    promessaUploadRef.current = null
    if (origem?.tipo === 'arquivo' && origem.urlPreview) {
      URL.revokeObjectURL(origem.urlPreview)
    }
    if (sessaoLocal && sessaoLocal.status !== 'na_fila' && sessaoLocal.status !== 'renderizando') {
      cancelarSessaoVideo(sessaoLocal.id).catch(() => undefined)
    }
  }

  function iniciarUploadEmSegundoPlano(arquivo: File): Promise<SessaoEditorVideoServidor | null> {
    const controlador = new AbortController()
    abortUploadRef.current = controlador
    setUpload({
      status: 'enviando',
      bytesEnviados: 0,
      totalBytes: arquivo.size,
      erro: null,
    })

    const promessa = enviarVideoEmPartes({
      arquivo,
      signal: controlador.signal,
      onBytesEnviados: (bytes) => {
        setUpload((anterior) => ({
          ...anterior,
          bytesEnviados: Math.min(arquivo.size, bytes),
        }))
      },
    })
      .then((sessaoPronta) => {
        setSessaoLocal(sessaoPronta)
        statusAnteriorRef.current = sessaoPronta.status
        setUpload({
          status: 'concluido',
          bytesEnviados: arquivo.size,
          totalBytes: arquivo.size,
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
        if (erro instanceof EnvioVideoCanceladoError) {
          setUpload(UPLOAD_INICIAL)
          return null
        }
        const mensagem = extrairMensagemErroVideo(erro)
        setUpload({
          status: 'erro',
          bytesEnviados: 0,
          totalBytes: arquivo.size,
          erro: mensagem,
        })
        addToast({ title: mensagem, color: 'danger' })
        return null
      })

    promessaUploadRef.current = promessa
    return promessa
  }

  function inicializarDuracaoSeNecessario(duracao: number) {
    if (!Number.isFinite(duracao) || duracao <= 0) return
    const arredondada = arredondarDecimo(duracao)
    setDuracaoSegundos(arredondada)
    setTrechos((atuais) => {
      if (atuais.length > 0) return atuais
      const inicial = criarTrechoInicial(arredondada)
      setTrechoSelecionadoId(inicial.id)
      return [inicial]
    })
  }

  function resetarEdicao() {
    setDuracaoSegundos(0)
    setDimensoes(null)
    setTempoAtual(0)
    setReproduzindo(false)
    setComparandoOriginal(false)
    setModo('unir')
    setTrechos([])
    setTrechoSelecionadoId(null)
    setAjustes(AJUSTES_PADRAO_VIDEO)
    setSessaoLocal(null)
    statusAnteriorRef.current = null
  }

  function abrirArquivoLocal(arquivo: File) {
    const erroValidacao = validarArquivoVideoLocal(arquivo)
    if (erroValidacao) {
      addToast({ title: erroValidacao, color: 'danger' })
      return
    }

    limparEstadoSessaoAnterior()
    resetarEdicao()

    const urlPreview = URL.createObjectURL(arquivo)
    setOrigem({
      tipo: 'arquivo',
      nome: arquivo.name,
      tamanhoBytes: arquivo.size,
      tipoMime: arquivo.type || 'video/mp4',
      urlPreview,
      arquivoLocal: arquivo,
      mediaItemOrigem: null,
      dataSugeridaIso: sugerirDataDeArquivo(arquivo),
    })

    void iniciarUploadEmSegundoPlano(arquivo)
  }

  async function abrirMidiaExistente(midia: MediaItem) {
    limparEstadoSessaoAnterior()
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
        erro: null,
      })

      const metadata = midia.metadata as Record<string, unknown> | undefined
      const nomeOriginal =
        typeof metadata?.nome_original === 'string' && metadata.nome_original.trim()
          ? metadata.nome_original
          : sessao.nome

      setOrigem({
        tipo: 'midia',
        nome: nomeOriginal,
        tamanhoBytes: sessao.tamanhoBytes,
        tipoMime: 'video/mp4',
        urlPreview: montarUrlStreamVideo(midia.uuid),
        arquivoLocal: null,
        mediaItemOrigem: midia,
        dataSugeridaIso: sugerirDataDeMidia(midia),
      })

      if (sessao.duracaoSegundos && sessao.duracaoSegundos > 0) {
        inicializarDuracaoSeNecessario(sessao.duracaoSegundos)
      }
      if (sessao.largura && sessao.altura) {
        setDimensoes({ largura: sessao.largura, altura: sessao.altura })
      }
    } catch (erro) {
      addToast({ title: extrairMensagemErroVideo(erro), color: 'danger' })
    } finally {
      setCarregandoMidia(false)
    }
  }

  function trocarVideo() {
    limparEstadoSessaoAnterior()
    resetarEdicao()
    setOrigem(null)
    setUpload(UPLOAD_INICIAL)
  }

  function retentarUpload() {
    if (!origem?.arquivoLocal) return
    void iniciarUploadEmSegundoPlano(origem.arquivoLocal)
  }

  function aoCarregarMetadataVideo() {
    const el = videoRef.current
    if (!el) return
    if (Number.isFinite(el.duration) && el.duration > 0) {
      inicializarDuracaoSeNecessario(el.duration)
    }
    if (el.videoWidth > 0 && el.videoHeight > 0) {
      setDimensoes({ largura: el.videoWidth, altura: el.videoHeight })
    }
    el.playbackRate = ajustes.velocidade
    el.muted = ajustes.mudo
    el.volume = Math.min(1, ajustes.volume / 100)
  }

  function aoAtualizarTempoVideo() {
    const el = videoRef.current
    if (!el) return
    const atual = el.currentTime
    setTempoAtual(atual)

    if (!pularCortes || !reproduzindo || trechos.length === 0) return

    const verificacao = proximoTempoValidoNosTrechos(trechos, atual)
    if (verificacao.dentro) return

    if (verificacao.proximoTempo !== null) {
      el.currentTime = verificacao.proximoTempo
      setTempoAtual(verificacao.proximoTempo)
      return
    }

    el.pause()
    setReproduzindo(false)
    const primeiro = [...trechos].sort((a, b) => a.inicioSegundos - b.inicioSegundos)[0]
    if (primeiro) {
      el.currentTime = primeiro.inicioSegundos
      setTempoAtual(primeiro.inicioSegundos)
    }
  }

  function irParaTempo(segundos: number) {
    const limitado = Math.max(0, Math.min(duracaoSegundos, segundos))
    setTempoAtual(limitado)
    if (videoRef.current) {
      videoRef.current.currentTime = limitado
    }
  }

  function alternarReproducao() {
    const el = videoRef.current
    if (!el) return
    if (el.paused) {
      if (pularCortes && trechos.length > 0) {
        const verificacao = proximoTempoValidoNosTrechos(trechos, el.currentTime)
        if (!verificacao.dentro) {
          const destino =
            verificacao.proximoTempo ??
            [...trechos].sort((a, b) => a.inicioSegundos - b.inicioSegundos)[0]?.inicioSegundos ??
            0
          el.currentTime = destino
          setTempoAtual(destino)
        }
      }
      el.play().catch(() => undefined)
      return
    }
    el.pause()
  }

  function pularSegundos(delta: number) {
    irParaTempo(tempoAtual + delta)
  }

  function atualizarAjuste<K extends keyof AjustesVideo>(chave: K, valor: AjustesVideo[K]) {
    setAjustes((anterior) => {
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
  }

  function aplicarPresetCor(presetId: string) {
    const preset = PRESETS_COR_VIDEO.find((item) => item.id === presetId)
    if (!preset) return
    setAjustes((anterior) => ({ ...anterior, ...preset.ajustes }))
  }

  function girarVideo90() {
    const proxima = ((ajustes.rotacao + 90) % 360) as RotacaoVideo
    atualizarAjuste('rotacao', proxima)
  }

  function restaurarAjustes() {
    setAjustes(AJUSTES_PADRAO_VIDEO)
    const el = videoRef.current
    if (!el) return
    el.playbackRate = 1
    el.muted = false
    el.volume = 1
  }

  function dividirNoCursor() {
    const resultado = dividirTrechoNoCursor(trechos, tempoAtual)
    if (!resultado.novoSelecionadoId) {
      addToast({ title: 'Posicione o cursor dentro de um trecho para dividir.', color: 'info' })
      return
    }
    setTrechos(resultado.trechos)
    setTrechoSelecionadoId(resultado.novoSelecionadoId)
  }

  function adicionarTrecho() {
    const resultado = adicionarNovoTrecho(trechos, duracaoSegundos, tempoAtual)
    if (!resultado.novoId) {
      addToast({ title: 'Limite máximo de 30 trechos atingido.', color: 'info' })
      return
    }
    setTrechos(resultado.trechos)
    setTrechoSelecionadoId(resultado.novoId)
  }

  function duplicarTrecho(trechoId: string) {
    if (trechos.length >= 30) {
      addToast({ title: 'Limite máximo de 30 trechos atingido.', color: 'info' })
      return
    }
    const alvo = trechos.find((item) => item.id === trechoId)
    if (!alvo) return
    const copia: TrechoVideo = {
      ...alvo,
      id: gerarIdTrecho(),
      nomeArquivo: alvo.nomeArquivo ? `${alvo.nomeArquivo}_copia` : '',
    }
    setTrechos((atuais) => [...atuais, copia])
    setTrechoSelecionadoId(copia.id)
  }

  function removerTrecho(trechoId: string) {
    if (trechos.length <= 1) {
      addToast({ title: 'É necessário manter pelo menos um trecho no vídeo.', color: 'info' })
      return
    }
    const restantes = trechos.filter((item) => item.id !== trechoId)
    setTrechos(restantes)
    if (trechoSelecionadoId === trechoId) {
      setTrechoSelecionadoId(restantes[0]?.id ?? null)
    }
  }

  function alterarLimiteTrecho(
    trechoId: string,
    campo: 'inicioSegundos' | 'fimSegundos',
    valorSegundos: number
  ) {
    setTrechos((atuais) =>
      ajustarLimiteTrecho(atuais, trechoId, campo, valorSegundos, duracaoSegundos)
    )
  }

  function atualizarDadosTrecho(
    trechoId: string,
    alteracao: Partial<Pick<TrechoVideo, 'nomeArquivo' | 'dataCaptura'>>
  ) {
    setTrechos((atuais) =>
      atuais.map((item) => (item.id === trechoId ? { ...item, ...alteracao } : item))
    )
  }

  function marcarInicioNoCursor() {
    const alvoId = trechoSelecionadoId ?? trechos[0]?.id
    if (!alvoId) return
    alterarLimiteTrecho(alvoId, 'inicioSegundos', tempoAtual)
  }

  function marcarFimNoCursor() {
    const alvoId = trechoSelecionadoId ?? trechos[0]?.id
    if (!alvoId) return
    alterarLimiteTrecho(alvoId, 'fimSegundos', tempoAtual)
  }

  function restaurarTrechos() {
    if (duracaoSegundos <= 0) return
    const inicial = criarTrechoInicial(duracaoSegundos)
    setTrechos([inicial])
    setTrechoSelecionadoId(inicial.id)
  }

  function reproduzirTrecho(trecho: TrechoVideo) {
    setTrechoSelecionadoId(trecho.id)
    irParaTempo(trecho.inicioSegundos)
    videoRef.current?.play().catch(() => undefined)
  }

  async function exportarVideo(dados: DadosExportacaoVideo) {
    if (!origem || trechos.length === 0) return

    setEnviandoExportacao(true)
    try {
      let sessaoPronta = sessaoAtiva
      if (!sessaoPronta && promessaUploadRef.current) {
        sessaoPronta = await promessaUploadRef.current
      }
      if (!sessaoPronta && origem.arquivoLocal) {
        sessaoPronta = await iniciarUploadEmSegundoPlano(origem.arquivoLocal)
      }
      if (!sessaoPronta) {
        return
      }

      const resposta = await solicitarExportacaoVideo(sessaoPronta.id, {
        modo: dados.modo,
        nomeBase: dados.nomeBase,
        categoriaId: dados.categoriaId,
        dataCaptura: converterInputDataParaBackend(dados.dataCaptura),
        intervaloMinutosClipes: dados.intervaloMinutosClipes,
        trechos: trechos.map((trecho) => ({
          inicioSegundos: trecho.inicioSegundos,
          fimSegundos: trecho.fimSegundos,
          nomeArquivo: trecho.nomeArquivo.trim() || null,
          dataCaptura: converterInputDataParaBackend(trecho.dataCaptura),
        })),
        ajustes,
      })

      setSessaoLocal(resposta)
      statusAnteriorRef.current = resposta.status
      queryClient.setQueryData(['editor-video', 'sessao', resposta.id], resposta)
    } catch (erro) {
      addToast({ title: extrairMensagemErroVideo(erro), color: 'danger' })
    } finally {
      setEnviandoExportacao(false)
    }
  }

  function alterarVelocidade(velocidade: VelocidadeVideo) {
    atualizarAjuste('velocidade', velocidade)
  }

  const duracaoFinalSegundos = calcularDuracaoTotalTrechos(trechos, ajustes.velocidade)

  return {
    videoRef,
    origem,
    sessaoAtiva,
    upload,
    carregandoMidia,
    duracaoSegundos,
    duracaoFinalSegundos,
    dimensoes,
    tempoAtual,
    reproduzindo,
    pularCortes,
    comparandoOriginal,
    modo,
    trechos,
    trechoSelecionadoId,
    ajustes,
    enviandoExportacao,
    setPularCortes,
    setComparandoOriginal,
    setModo,
    setTrechoSelecionadoId,
    setReproduzindo,
    abrirArquivoLocal,
    abrirMidiaExistente,
    trocarVideo,
    retentarUpload,
    aoCarregarMetadataVideo,
    aoAtualizarTempoVideo,
    irParaTempo,
    alternarReproducao,
    pularSegundos,
    atualizarAjuste,
    alterarVelocidade,
    aplicarPresetCor,
    girarVideo90,
    restaurarAjustes,
    dividirNoCursor,
    adicionarTrecho,
    duplicarTrecho,
    removerTrecho,
    alterarLimiteTrecho,
    atualizarDadosTrecho,
    marcarInicioNoCursor,
    marcarFimNoCursor,
    restaurarTrechos,
    reproduzirTrecho,
    exportarVideo,
  }
}
