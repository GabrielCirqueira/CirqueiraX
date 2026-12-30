import {
  baixarMidiaVideo,
  baixarSaidaProjetoVideo,
  consultarSessaoVideo,
  solicitarExportacaoVideo,
} from '@/features/editor-video/api'
import type { DestinoExportacaoVideo } from '@/features/editor-video/types'
import {
  EnvioVideoCanceladoError,
  enviarVideoEmPartes,
  extrairMensagemErroVideo,
} from '@/features/editor-video/utils/envioVideoEmPartes'
import { sugerirNomeBaseVideo } from '@/features/editor-video/utils/tempoVideo'
import { useMountEffect } from '@/shared/hooks'
import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { iniciarSessaoVideoDeItemProjeto } from '../api'
import type { ProgressoExportacaoVideos, ProgressoVideoExportacao, VideoLote } from '../types'
import { comReconexao, erroDeConexao, esperar } from '../utils/reconexao'

const INTERVALO_CONSULTA_MS = 3000
const CHAVES_INVALIDADAS = [['central-midias'], ['media-itens'], ['editor-video']]
const PERCENTUAL_FIM_ENVIO = 40
const PERCENTUAL_RENDER_PESO = 60
const INTERVALO_CLIPES_MINUTOS = 0

async function solicitarExportacaoSegura(
  sessaoId: string,
  pedido: Parameters<typeof solicitarExportacaoVideo>[1],
  signal: AbortSignal,
  aoReconectar: () => void
) {
  try {
    return await solicitarExportacaoVideo(sessaoId, pedido)
  } catch (erro) {
    if (!erroDeConexao(erro)) throw erro
    const atual = await comReconexao(
      () => consultarSessaoVideo(sessaoId, signal),
      signal,
      aoReconectar
    )
    if (atual.status !== 'pronto') return atual
    return comReconexao(() => solicitarExportacaoVideo(sessaoId, pedido), signal, aoReconectar)
  }
}

export function useExportacaoVideos() {
  const queryClient = useQueryClient()
  const [progresso, setProgresso] = useState<ProgressoExportacaoVideos | null>(null)
  const controladorRef = useRef<AbortController | null>(null)

  useMountEffect(() => () => controladorRef.current?.abort())

  function atualizarItem(id: string, mudanca: Partial<ProgressoVideoExportacao>) {
    setProgresso((atual) =>
      atual
        ? {
            ...atual,
            itens: atual.itens.map((item) => (item.id === id ? { ...item, ...mudanca } : item)),
          }
        : atual
    )
  }

  async function processar(
    video: VideoLote,
    destino: DestinoExportacaoVideo,
    categoriaId: string | null,
    signal: AbortSignal
  ) {
    atualizarItem(video.id, { etapa: 'enviando', percentual: 0 })
    const aoReconectar = () => atualizarItem(video.id, { etapa: 'reconectando' })
    const arquivo = video.arquivo
    const origemServidor = video.origemServidor
    const sessao =
      !arquivo && origemServidor
        ? await comReconexao(
            () =>
              iniciarSessaoVideoDeItemProjeto(
                origemServidor.projetoUuid,
                origemServidor.itemUuid,
                signal
              ),
            signal,
            aoReconectar
          )
        : await enviarVideoEmPartes({
            arquivo: arquivo as File,
            signal,
            onProgresso: ({ bytesEnviados }) =>
              atualizarItem(video.id, {
                percentual: Math.round(
                  (bytesEnviados / Math.max(arquivo?.size ?? 1, 1)) * PERCENTUAL_FIM_ENVIO
                ),
              }),
          })
    const inteiro = video.inicioSegundos <= 0 && video.fimSegundos >= video.duracaoSegundos
    const pedido = {
      modo: 'unir' as const,
      destino,
      projetoUuid: null,
      nomeBase: sugerirNomeBaseVideo(video.nome),
      categoriaId,
      dataCaptura: video.dataCaptura,
      intervaloMinutosClipes: INTERVALO_CLIPES_MINUTOS,
      trechos: [
        {
          inicioSegundos: inteiro ? 0 : video.inicioSegundos,
          fimSegundos: inteiro ? video.duracaoSegundos : video.fimSegundos,
          nomeArquivo: null,
          dataCaptura: video.dataCaptura,
        },
      ],
      ajustes: video.ajustes,
    }
    let atual = await solicitarExportacaoSegura(sessao.id, pedido, signal, aoReconectar)
    while (atual.status !== 'concluido' && atual.status !== 'erro') {
      atualizarItem(video.id, {
        etapa: atual.status === 'renderizando' ? 'renderizando' : 'na_fila',
        percentual: Math.min(
          99,
          PERCENTUAL_FIM_ENVIO + Math.round((atual.progresso / 100) * PERCENTUAL_RENDER_PESO)
        ),
      })
      await esperar(INTERVALO_CONSULTA_MS, signal)
      atual = await comReconexao(
        () => consultarSessaoVideo(sessao.id, signal),
        signal,
        aoReconectar
      )
    }
    if (atual.status === 'erro')
      throw new Error(atual.erro ?? 'O servidor não conseguiu renderizar.')
    if (destino === 'apenas_baixar') {
      for (const arquivoGerado of atual.arquivosGerados) {
        if (atual.projetoUuid) {
          await baixarSaidaProjetoVideo(
            atual.projetoUuid,
            arquivoGerado.indice,
            arquivoGerado.nomeArquivo
          )
        } else if (arquivoGerado.mediaItemUuid) {
          await baixarMidiaVideo(arquivoGerado.mediaItemUuid, arquivoGerado.nomeArquivo)
        }
      }
    }
    atualizarItem(video.id, { etapa: 'concluido', percentual: 100 })
  }

  async function exportar(
    videos: VideoLote[],
    destino: DestinoExportacaoVideo,
    categoriaId: string | null
  ) {
    controladorRef.current?.abort()
    const controlador = new AbortController()
    controladorRef.current = controlador
    const { signal } = controlador
    setProgresso({
      itens: videos.map((video) => ({
        id: video.id,
        nome: video.nome,
        etapa: 'enviando',
        percentual: 0,
        erro: null,
      })),
      finalizada: false,
      cancelada: false,
    })

    for (const video of videos) {
      if (signal.aborted) break
      try {
        await processar(video, destino, categoriaId, signal)
      } catch (erro) {
        if (signal.aborted || erro instanceof EnvioVideoCanceladoError) break
        atualizarItem(video.id, { etapa: 'erro', erro: extrairMensagemErroVideo(erro) })
      }
    }

    for (const chave of CHAVES_INVALIDADAS) queryClient.invalidateQueries({ queryKey: chave })
    setProgresso((atual) =>
      atual ? { ...atual, finalizada: true, cancelada: signal.aborted } : atual
    )
  }

  function enviarParaCategoria(videos: VideoLote[], categoriaId: string | null) {
    return exportar(videos, 'salvar_biblioteca', categoriaId)
  }

  function baixar(videos: VideoLote[]) {
    return exportar(videos, 'apenas_baixar', null)
  }

  function cancelar() {
    controladorRef.current?.abort()
  }

  function fechar() {
    if (progresso && !progresso.finalizada) return
    setProgresso(null)
  }

  return {
    progresso,
    emAndamento: progresso !== null && !progresso.finalizada,
    enviarParaCategoria,
    baixar,
    cancelar,
    fechar,
  }
}
