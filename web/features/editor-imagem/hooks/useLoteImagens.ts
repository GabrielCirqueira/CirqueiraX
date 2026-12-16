import type { EstadoItemProjeto } from '@/features/editor-midias/types'
import { useMountEffect } from '@/shared/hooks'
import { useRef, useState } from 'react'
import type { AjustesImagem, FotoLote } from '../types'
import { AJUSTES_PADRAO_IMAGEM, normalizarAjustesImagem } from '../utils/ajustesImagem'
import {
  LIMITE_FOTOS_LOTE,
  criarFotoLote,
  gerarMiniaturaAjustada,
  mimeDaFoto,
  prepararFotoLote,
  separarFotos,
} from '../utils/loteImagens'
import { chaveAjustesPixel } from '../utils/processamentoImagem'

const PREPAROS_SIMULTANEOS = 2
const MINIATURAS_SIMULTANEAS = 3
const LIMITE_HISTORICO = 60

type MapaAjustes = Record<string, AjustesImagem>

export interface EntradaFotoRestaurada {
  id: string
  nome: string
  arquivo: File
  arquivoOriginal?: File
  estado: EstadoItemProjeto
}

export interface ResultadoAdicao {
  adicionadas: number
  ignorados: number
  excedentes: number
}

function chaveCompleta(ajustes: AjustesImagem): string {
  return `${chaveAjustesPixel(ajustes)}|${ajustes.vinheta}|${ajustes.granulacao}|${ajustes.opacidade}|${ajustes.molduraEspessura}|${ajustes.molduraCor}`
}

export function useLoteImagens() {
  const [fotos, setFotos] = useState<FotoLote[]>([])
  const [selecionadas, setSelecionadas] = useState<Set<string>>(new Set())
  const [focadaId, setFocadaId] = useState<string | null>(null)
  const [historico, setHistorico] = useState<{ passado: MapaAjustes[]; futuro: MapaAjustes[] }>({
    passado: [],
    futuro: [],
  })

  const fotosRef = useRef<FotoLote[]>(fotos)
  fotosRef.current = fotos
  const ultimaClicadaRef = useRef<string | null>(null)
  const filaPreparo = useRef<string[]>([])
  const preparando = useRef(0)
  const filaMiniaturas = useRef(new Set<string>())
  const gerandoMiniaturas = useRef(0)
  const chavesRenderizadas = useRef(new Map<string, string>())
  const urlsCriadas = useRef(new Set<string>())

  useMountEffect(() => () => {
    for (const url of urlsCriadas.current) URL.revokeObjectURL(url)
    urlsCriadas.current.clear()
  })

  function criarUrl(blob: Blob): string {
    const url = URL.createObjectURL(blob)
    urlsCriadas.current.add(url)
    return url
  }

  function revogarUrl(url: string | null) {
    if (!url || !urlsCriadas.current.has(url)) return
    URL.revokeObjectURL(url)
    urlsCriadas.current.delete(url)
  }

  function atualizarFoto(id: string, mudar: (foto: FotoLote) => FotoLote) {
    setFotos((atuais) => {
      const proximas = atuais.map((foto) => (foto.id === id ? mudar(foto) : foto))
      fotosRef.current = proximas
      return proximas
    })
  }

  function buscar(id: string): FotoLote | undefined {
    return fotosRef.current.find((foto) => foto.id === id)
  }

  function processarFilaPreparo() {
    while (preparando.current < PREPAROS_SIMULTANEOS && filaPreparo.current.length > 0) {
      const id = filaPreparo.current.shift() as string
      const foto = buscar(id)
      if (!foto) continue
      preparando.current += 1
      prepararFotoLote(foto)
        .then(({ largura, altura, miniaturaBase, dataExif }) => {
          const urlBase = criarUrl(miniaturaBase)
          atualizarFoto(id, (atual) => {
            const usarExif = dataExif !== null && atual.fonteData !== 'manual'
            return {
              ...atual,
              largura,
              altura,
              miniaturaBase,
              miniaturaBaseUrl: urlBase,
              miniaturaUrl: urlBase,
              situacao: 'pronta',
              dataCaptura: usarExif ? dataExif : atual.dataCaptura,
              fonteData: usarExif ? 'exif' : atual.fonteData,
              dataOriginal: dataExif ?? atual.dataOriginal,
              fonteDataOriginal: dataExif ? 'exif' : atual.fonteDataOriginal,
            }
          })
          chavesRenderizadas.current.set(id, chaveCompleta(AJUSTES_PADRAO_IMAGEM))
          agendarMiniaturas([id])
        })
        .catch((erro: unknown) => {
          atualizarFoto(id, (atual) => ({
            ...atual,
            situacao: 'erro',
            erro: erro instanceof Error ? erro.message : 'Não foi possível abrir a foto.',
          }))
        })
        .finally(() => {
          preparando.current -= 1
          processarFilaPreparo()
        })
    }
  }

  function processarFilaMiniaturas() {
    while (gerandoMiniaturas.current < MINIATURAS_SIMULTANEAS && filaMiniaturas.current.size > 0) {
      const id = filaMiniaturas.current.values().next().value as string
      filaMiniaturas.current.delete(id)
      const foto = buscar(id)
      if (!foto?.miniaturaBase) continue
      const chave = chaveCompleta(foto.ajustes)
      if (chavesRenderizadas.current.get(id) === chave) continue
      gerandoMiniaturas.current += 1
      gerarMiniaturaAjustada(foto.miniaturaBase, foto.ajustes)
        .then((blob) => {
          const atual = buscar(id)
          if (!atual) return
          if (chaveCompleta(atual.ajustes) !== chave) {
            filaMiniaturas.current.add(id)
            return
          }
          const url = blob === atual.miniaturaBase ? atual.miniaturaBaseUrl : criarUrl(blob)
          if (atual.miniaturaUrl !== atual.miniaturaBaseUrl) revogarUrl(atual.miniaturaUrl)
          chavesRenderizadas.current.set(id, chave)
          atualizarFoto(id, (foto) => ({ ...foto, miniaturaUrl: url }))
        })
        .catch(() => undefined)
        .finally(() => {
          gerandoMiniaturas.current -= 1
          processarFilaMiniaturas()
        })
    }
  }

  function agendarMiniaturas(ids: string[]) {
    for (const id of ids) filaMiniaturas.current.add(id)
    processarFilaMiniaturas()
  }

  function adicionarArquivos(arquivos: File[]): ResultadoAdicao {
    const { fotos: imagens, ignorados } = separarFotos(arquivos)
    const jaExistem = new Set(
      fotosRef.current.map(
        (foto) =>
          `${foto.nome}|${(foto.arquivoOriginal ?? foto.arquivo).size}|${(foto.arquivoOriginal ?? foto.arquivo).lastModified}`
      )
    )
    const novas = imagens.filter(
      (arquivo) => !jaExistem.has(`${arquivo.name}|${arquivo.size}|${arquivo.lastModified}`)
    )
    const vagas = Math.max(0, LIMITE_FOTOS_LOTE - fotosRef.current.length)
    const aceitas = novas.slice(0, vagas).map(criarFotoLote)
    if (aceitas.length > 0) {
      const proximas = [...fotosRef.current, ...aceitas]
      fotosRef.current = proximas
      setFotos(proximas)
      filaPreparo.current.push(...aceitas.map((foto) => foto.id))
      processarFilaPreparo()
    }
    return {
      adicionadas: aceitas.length,
      ignorados: ignorados + (imagens.length - novas.length),
      excedentes: Math.max(0, novas.length - vagas),
    }
  }

  function restaurarFotos(entradas: EntradaFotoRestaurada[]) {
    const restauradas = entradas.map((entrada): FotoLote => {
      const base = criarFotoLote(entrada.arquivo)
      return {
        ...base,
        id: entrada.id,
        nome: entrada.nome,
        arquivoOriginal: entrada.arquivoOriginal,
        ajustes: entrada.estado.ajustes
          ? normalizarAjustesImagem(entrada.estado.ajustes as AjustesImagem)
          : base.ajustes,
        dataCaptura: entrada.estado.dataCaptura ?? base.dataCaptura,
        fonteData: entrada.estado.fonteData ?? base.fonteData,
      }
    })
    const proximas = [...fotosRef.current, ...restauradas]
    fotosRef.current = proximas
    setFotos(proximas)
    filaPreparo.current.push(...restauradas.map((foto) => foto.id))
    processarFilaPreparo()
  }

  function remover(ids: string[]) {
    const alvo = new Set(ids)
    for (const foto of fotosRef.current) {
      if (!alvo.has(foto.id)) continue
      if (foto.miniaturaUrl !== foto.miniaturaBaseUrl) revogarUrl(foto.miniaturaUrl)
      revogarUrl(foto.miniaturaBaseUrl)
      chavesRenderizadas.current.delete(foto.id)
      filaMiniaturas.current.delete(foto.id)
    }
    filaPreparo.current = filaPreparo.current.filter((id) => !alvo.has(id))
    const proximas = fotosRef.current.filter((foto) => !alvo.has(foto.id))
    fotosRef.current = proximas
    setFotos(proximas)
    setSelecionadas((atuais) => new Set([...atuais].filter((id) => !alvo.has(id))))
    if (focadaId && alvo.has(focadaId)) setFocadaId(null)
  }

  function mapaAtual(): MapaAjustes {
    return Object.fromEntries(fotosRef.current.map((foto) => [foto.id, foto.ajustes]))
  }

  function aplicarMapa(mapa: MapaAjustes) {
    const mudadas: string[] = []
    const proximas = fotosRef.current.map((foto) => {
      const ajustes = mapa[foto.id]
      if (!ajustes || ajustes === foto.ajustes) return foto
      mudadas.push(foto.id)
      return { ...foto, ajustes }
    })
    fotosRef.current = proximas
    setFotos(proximas)
    agendarMiniaturas(mudadas)
  }

  function alterarAjustes(
    ids: string[],
    mudar: (atual: AjustesImagem, id: string) => AjustesImagem
  ) {
    if (ids.length === 0) return
    const antes = mapaAtual()
    const alvo = new Set(ids)
    const mapa: MapaAjustes = {}
    for (const foto of fotosRef.current) {
      if (alvo.has(foto.id)) mapa[foto.id] = mudar(foto.ajustes, foto.id)
    }
    setHistorico((atual) => ({
      passado: [...atual.passado, antes].slice(-LIMITE_HISTORICO),
      futuro: [],
    }))
    aplicarMapa(mapa)
  }

  function aplicarParcial(ids: string[], parcial: Partial<AjustesImagem>) {
    alterarAjustes(ids, (atual) => normalizarAjustesImagem({ ...atual, ...parcial }))
  }

  function aplicarPorFoto(porFoto: Record<string, Partial<AjustesImagem>>) {
    alterarAjustes(Object.keys(porFoto), (atual, id) =>
      normalizarAjustesImagem({ ...atual, ...porFoto[id] })
    )
  }

  async function trocarArquivo(id: string, arquivo: File, arquivoOriginal?: File) {
    const foto = buscar(id)
    if (!foto) return
    const tipoMime = mimeDaFoto(arquivo) ?? foto.tipoMime
    const { largura, altura, miniaturaBase } = await prepararFotoLote({
      ...foto,
      arquivo,
      tipoMime,
    })
    const atual = buscar(id)
    if (!atual) return
    if (atual.miniaturaUrl !== atual.miniaturaBaseUrl) revogarUrl(atual.miniaturaUrl)
    revogarUrl(atual.miniaturaBaseUrl)
    const urlBase = criarUrl(miniaturaBase)
    chavesRenderizadas.current.set(id, chaveCompleta(AJUSTES_PADRAO_IMAGEM))
    atualizarFoto(id, (anterior) => ({
      ...anterior,
      arquivo,
      arquivoOriginal,
      tipoMime,
      largura,
      altura,
      miniaturaBase,
      miniaturaBaseUrl: urlBase,
      miniaturaUrl: urlBase,
    }))
    agendarMiniaturas([id])
  }

  function limparManchas(id: string, arquivo: File) {
    const foto = buscar(id)
    if (foto) void trocarArquivo(id, arquivo, foto.arquivoOriginal ?? foto.arquivo)
  }

  function restaurarArquivo(id: string) {
    const original = buscar(id)?.arquivoOriginal
    if (original) void trocarArquivo(id, original)
  }

  function definirAjustes(ids: string[], ajustes: AjustesImagem) {
    alterarAjustes(ids, () => ajustes)
  }

  function desfazer() {
    const anterior = historico.passado.at(-1)
    if (!anterior) return
    const atual = mapaAtual()
    setHistorico({ passado: historico.passado.slice(0, -1), futuro: [...historico.futuro, atual] })
    aplicarMapa(anterior)
  }

  function refazer() {
    const proximo = historico.futuro.at(-1)
    if (!proximo) return
    const atual = mapaAtual()
    setHistorico({ passado: [...historico.passado, atual], futuro: historico.futuro.slice(0, -1) })
    aplicarMapa(proximo)
  }

  function definirDatas(datas: Record<string, string>) {
    setFotos((atuais) => {
      const proximas = atuais.map((foto) => {
        const data = datas[foto.id]
        if (!data || data === foto.dataCaptura) return foto
        const ehOriginal = data === foto.dataOriginal
        return {
          ...foto,
          dataCaptura: data,
          fonteData: ehOriginal ? foto.fonteDataOriginal : ('manual' as const),
        }
      })
      fotosRef.current = proximas
      return proximas
    })
  }

  function restaurarDatas(ids: string[]) {
    const alvo = new Set(ids)
    definirDatas(
      Object.fromEntries(
        fotosRef.current
          .filter((foto) => alvo.has(foto.id))
          .map((foto) => [foto.id, foto.dataOriginal])
      )
    )
  }

  function alternarSelecao(id: string, intervalo: boolean) {
    const ancora = ultimaClicadaRef.current
    ultimaClicadaRef.current = id
    setSelecionadas((atuais) => {
      const proximas = new Set(atuais)
      if (intervalo && ancora) {
        const ids = fotosRef.current.map((foto) => foto.id)
        const inicio = ids.indexOf(ancora)
        const fim = ids.indexOf(id)
        if (inicio >= 0 && fim >= 0) {
          for (const item of ids.slice(Math.min(inicio, fim), Math.max(inicio, fim) + 1)) {
            proximas.add(item)
          }
          return proximas
        }
      }
      if (proximas.has(id)) {
        proximas.delete(id)
        return proximas
      }
      proximas.add(id)
      return proximas
    })
  }

  function selecionarTodas() {
    setSelecionadas(new Set(fotosRef.current.map((foto) => foto.id)))
  }

  function limparSelecao() {
    setSelecionadas(new Set())
  }

  function focarVizinha(passo: number) {
    const lista = fotosRef.current
    if (lista.length === 0) return
    const indice = lista.findIndex((foto) => foto.id === focadaId)
    const proxima = lista[(indice + passo + lista.length) % lista.length]
    if (proxima) setFocadaId(proxima.id)
  }

  function limparTudo() {
    remover(fotosRef.current.map((foto) => foto.id))
    setHistorico({ passado: [], futuro: [] })
  }

  return {
    fotos,
    selecionadas,
    focadaId,
    focada: fotos.find((foto) => foto.id === focadaId) ?? null,
    podeDesfazer: historico.passado.length > 0,
    podeRefazer: historico.futuro.length > 0,
    adicionarArquivos,
    restaurarFotos,
    remover,
    aplicarParcial,
    aplicarPorFoto,
    limparManchas,
    restaurarArquivo,
    definirAjustes,
    desfazer,
    refazer,
    definirDatas,
    restaurarDatas,
    alternarSelecao,
    selecionarTodas,
    limparSelecao,
    setFocadaId,
    focarVizinha,
    limparTudo,
  }
}
