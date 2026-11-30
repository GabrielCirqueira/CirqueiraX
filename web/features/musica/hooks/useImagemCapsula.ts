import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { obterCapsulaMusica } from '../api'
import type { FonteMusica } from '../types'
import {
  type ConteudoImagemCapsula,
  carregarImagensCapsula,
  chavesImagensFaltantesCapsula,
  montarImagensCapsula,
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
  const imagens = capsula.data
    ? montarImagensCapsula(capsula.data, mapaImagens.data, conteudo)
    : null
  const imagensProntas = chaves.length === 0 || mapaImagens.data !== undefined

  const imagensCarregadas = useQuery({
    queryKey: MUSICA_QUERY_KEYS.imagemCapsula(ano, mes, { fonte, conteudo }, imagens ?? {}),
    queryFn: () => {
      if (!imagens) throw new Error('Imagens indisponíveis')
      return carregarImagensCapsula(imagens)
    },
    enabled: aberto && Boolean(imagens) && imagensProntas,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: TEMPO_IMAGENS_GUARDADAS_MS,
    placeholderData: keepPreviousData,
    retry: false,
  })

  return {
    capsula: capsula.data,
    imagensCarregadas: imagensCarregadas.data,
    carregando:
      capsula.isFetching ||
      imagensCarregadas.isLoading ||
      (aberto && Boolean(capsula.data) && !imagensProntas),
    erro: capsula.isError || imagensCarregadas.isError,
    semDados: capsula.data?.totalStreams === 0,
  }
}
