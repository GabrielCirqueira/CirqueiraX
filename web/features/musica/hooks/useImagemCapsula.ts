import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { obterCapsulaMusica } from '../api'
import type { FonteMusica } from '../types'
import {
  type ConteudoImagemCapsula,
  chavesImagensFaltantesCapsula,
  montarImagensCapsula,
  obterImagensCarregadasCapsula,
  precarregarImagensCapsula,
} from '../utils'
import { MUSICA_QUERY_KEYS } from './chavesQueryMusica'
import { useImagensMusica } from './useImagensMusica'

const TEMPO_DADOS_FRESCOS_MS = 60_000
const TEMPO_IMAGENS_GUARDADAS_MS = 120_000

export function usePreviaImagemCapsula(
  ano: number,
  mes: number,
  fonte: FonteMusica,
  conteudo: ConteudoImagemCapsula,
  aberto: boolean
) {
  const capsula = useQuery({
    queryKey: MUSICA_QUERY_KEYS.capsulaDetalhe(fonte, ano, mes),
    queryFn: () => obterCapsulaMusica(ano, mes, fonte),
    enabled: aberto,
    staleTime: TEMPO_DADOS_FRESCOS_MS,
    placeholderData: keepPreviousData,
    retry: false,
  })
  const chaves = chavesImagensFaltantesCapsula(capsula.data, conteudo)
  const mapaImagens = useImagensMusica(aberto ? chaves : [])
  const imagens = useMemo(
    () => (capsula.data ? montarImagensCapsula(capsula.data, mapaImagens.data, conteudo) : null),
    [capsula.data, mapaImagens.data, conteudo]
  )
  const imagensProntas = chaves.length === 0 || mapaImagens.data !== undefined

  const precarregamento = useQuery({
    queryKey: ['musica', 'imagem-capsula-recursos', ano, mes, fonte, conteudo, imagens ?? {}],
    queryFn: () => {
      if (!imagens) return 0
      return precarregarImagensCapsula(imagens)
    },
    enabled: aberto && Boolean(imagens) && imagensProntas,
    staleTime: 0,
    gcTime: TEMPO_IMAGENS_GUARDADAS_MS,
    retry: false,
  })

  const versaoImagens = precarregamento.dataUpdatedAt
  const imagensCarregadas = useMemo(() => {
    if (!imagens) return undefined
    void versaoImagens
    return obterImagensCarregadasCapsula(imagens)
  }, [imagens, versaoImagens])

  return {
    capsula: capsula.data,
    imagensCarregadas,
    carregando:
      capsula.isFetching ||
      precarregamento.isFetching ||
      (aberto && Boolean(capsula.data) && !imagensProntas),
    erro: capsula.isError || precarregamento.isError,
    semDados: capsula.data?.totalStreams === 0,
  }
}
