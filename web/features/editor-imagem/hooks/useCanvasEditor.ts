import { type RefObject, useCallback, useMemo, useRef, useState } from 'react'
import type {
  AcaoHistorico,
  Anotacao,
  GuiaAlinhamento,
  HistoricoAnotacoes,
  ImagemEditor,
  InteracaoPonteiro,
  RecursoImagemCamada,
} from '../types'
import { carregarFontesFaltantes, renderizarCena } from '../utils/desenhoCanvas'
import { renderizarSobreposicao } from '../utils/desenhoSelecao'
import { escalaDaTela, obterRecorteAtivo } from '../utils/geometria'
import { HISTORICO_VAZIO, aplicarAcaoHistorico } from '../utils/historicoAnotacoes'

function substituirAnotacao(anotacoes: Anotacao[], substituta: Anotacao | null): Anotacao[] {
  if (!substituta) return anotacoes
  return anotacoes.map((anotacao) => (anotacao.id === substituta.id ? substituta : anotacao))
}

export function useCanvasEditor(
  imagem: ImagemEditor | null,
  recursosImagemRef: RefObject<Map<string, RecursoImagemCamada>>
) {
  const [historico, setHistorico] = useState<HistoricoAnotacoes>(HISTORICO_VAZIO)
  const [selecionadaId, setSelecionadaId] = useState<string | null>(null)

  const historicoRef = useRef<HistoricoAnotacoes>(historico)
  const selecionadaIdRef = useRef<string | null>(null)
  const canvasBaseRef = useRef<HTMLCanvasElement | null>(null)
  const canvasSobreposicaoRef = useRef<HTMLCanvasElement | null>(null)
  const interacaoRef = useRef<InteracaoPonteiro | null>(null)
  const substitutaRef = useRef<Anotacao | null>(null)
  const idOcultoRef = useRef<string | null>(null)
  const guiasRef = useRef<GuiaAlinhamento[]>([])
  const quadroPendenteRef = useRef<number | null>(null)
  const baseDesatualizadaRef = useRef(false)

  const recorte = useMemo(
    () => (imagem ? obterRecorteAtivo(imagem, historico.anotacoes) : null),
    [imagem, historico.anotacoes]
  )

  const selecionada = useMemo(
    () => historico.anotacoes.find((anotacao) => anotacao.id === selecionadaId) ?? null,
    [historico.anotacoes, selecionadaId]
  )

  function escalaAtual(): number {
    const canvasBase = canvasBaseRef.current
    return canvasBase ? escalaDaTela(canvasBase) : 1
  }

  function anotacoesVisiveis(): Anotacao[] {
    const anotacoes = substituirAnotacao(historicoRef.current.anotacoes, substitutaRef.current)
    const idOculto = idOcultoRef.current
    return idOculto ? anotacoes.filter((anotacao) => anotacao.id !== idOculto) : anotacoes
  }

  function desenharAgora(redesenharBase: boolean) {
    const canvasBase = canvasBaseRef.current
    if (!imagem || !canvasBase) return
    const recorteAtual = obterRecorteAtivo(imagem, historicoRef.current.anotacoes)
    const visiveis = anotacoesVisiveis()
    const recursos = recursosImagemRef.current

    if (redesenharBase) {
      renderizarCena(canvasBase, imagem, visiveis, recorteAtual, null, recursos)
      carregarFontesFaltantes(visiveis, () => agendarDesenho(true))
    }

    const canvasSobreposicao = canvasSobreposicaoRef.current
    if (!canvasSobreposicao) return
    const interacao = interacaoRef.current
    renderizarSobreposicao(canvasSobreposicao, canvasBase, imagem, recorteAtual, {
      emAndamento: interacao?.tipo === 'desenhando' ? interacao.anotacao : null,
      selecionada: visiveis.find((anotacao) => anotacao.id === selecionadaIdRef.current) ?? null,
      guias: guiasRef.current,
      escalaTela: escalaDaTela(canvasBase),
      recursosImagem: recursos,
    })
  }

  function agendarDesenho(redesenharBase: boolean) {
    baseDesatualizadaRef.current ||= redesenharBase
    if (quadroPendenteRef.current !== null) return
    quadroPendenteRef.current = requestAnimationFrame(() => {
      quadroPendenteRef.current = null
      const redesenhar = baseDesatualizadaRef.current
      baseDesatualizadaRef.current = false
      desenharAgora(redesenhar)
    })
  }

  const registrarCanvasBase = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      canvasBaseRef.current = canvas
      if (canvas && imagem) desenharAgora(true)
    },
    [imagem]
  )

  const registrarCanvasSobreposicao = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      canvasSobreposicaoRef.current = canvas
      if (canvas && imagem) desenharAgora(false)
    },
    [imagem]
  )

  function selecionar(id: string | null) {
    if (selecionadaIdRef.current === id) return
    selecionadaIdRef.current = id
    setSelecionadaId(id)
    desenharAgora(false)
  }

  function aplicarNoHistorico(acao: AcaoHistorico) {
    const proximo = aplicarAcaoHistorico(historicoRef.current, acao)
    if (proximo === historicoRef.current) return
    historicoRef.current = proximo
    setHistorico(proximo)

    const idSelecionado = selecionadaIdRef.current
    if (idSelecionado && !proximo.anotacoes.some((anotacao) => anotacao.id === idSelecionado)) {
      selecionadaIdRef.current = null
      setSelecionadaId(null)
    }
    desenharAgora(true)
  }

  function previsualizar(substituta: Anotacao | null) {
    substitutaRef.current = substituta
    agendarDesenho(true)
  }

  function definirGuias(guias: GuiaAlinhamento[]) {
    if (guias.length === 0 && guiasRef.current.length === 0) return
    guiasRef.current = guias
    agendarDesenho(false)
  }

  function ocultarDuranteEdicao(id: string | null) {
    idOcultoRef.current = id
    desenharAgora(true)
  }

  function reiniciar() {
    historicoRef.current = HISTORICO_VAZIO
    setHistorico(HISTORICO_VAZIO)
    selecionadaIdRef.current = null
    setSelecionadaId(null)
    interacaoRef.current = null
    substitutaRef.current = null
    idOcultoRef.current = null
    guiasRef.current = []
  }

  function carregarAnotacoes(anotacoes: Anotacao[]) {
    const proximo = aplicarAcaoHistorico(HISTORICO_VAZIO, { tipo: 'carregar', anotacoes })
    historicoRef.current = proximo
    setHistorico(proximo)
    selecionadaIdRef.current = null
    setSelecionadaId(null)
    interacaoRef.current = null
    substitutaRef.current = null
    idOcultoRef.current = null
    guiasRef.current = []
  }

  function anotacaoSelecionadaAtual(): Anotacao | null {
    return (
      historicoRef.current.anotacoes.find((anotacao) => anotacao.id === selecionadaIdRef.current) ??
      null
    )
  }

  return {
    historico,
    historicoRef,
    recorte,
    selecionada,
    canvasBaseRef,
    interacaoRef,
    escalaAtual,
    desenharAgora,
    agendarDesenho,
    registrarCanvasBase,
    registrarCanvasSobreposicao,
    selecionar,
    aplicarNoHistorico,
    previsualizar,
    definirGuias,
    ocultarDuranteEdicao,
    reiniciar,
    carregarAnotacoes,
    anotacaoSelecionadaAtual,
  }
}
