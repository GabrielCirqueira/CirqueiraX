import { addToast } from '@/shared/components/ui/toaster'
import { Globe } from 'lucide-react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { consultarPedidoDownload, criarPedidoDownload } from '../api'
import type { PedidoDownloadResposta } from '../types'
import {
  PedidoDownloadExpiradoError,
  aguardarPedidoDownload,
} from '../utils/aguardarPedidoDownload'
import { type PlataformaDetectada, identificarPlataforma } from '../utils/plataformaVideo'

// Itens concluídos saem da fila; nela só ficam os pendentes, o que está baixando e os que falharam
export type StatusItemFila = 'pendente' | 'baixando' | 'erro'

export interface ItemFilaDownload {
  id: string
  url: string
  categoriaId: string | null
  nomeCategoria?: string
  status: StatusItemFila
  plataforma: PlataformaDetectada
  titulo?: string
  pedidoId?: string
  erro?: string
  adicionadoEm: number
  iniciadoEm?: number
  finalizadoEm?: number
}

interface FilaDownloadsState {
  itens: ItemFilaDownload[]
  pausado: boolean
  painelAberto: boolean
  processandoAtivo: boolean
  /** Downloads concluídos no lote atual, usado só para a barra de progresso */
  concluidosLote: number

  // Ações da Fila
  adicionarUrls: (
    urls: string[],
    categoriaId?: string | null,
    nomeCategoria?: string,
    onItemConcluido?: () => void
  ) => number
  removerItem: (id: string) => void
  limparErros: () => void
  limparTudo: () => void
  pausar: () => void
  retomar: (onItemConcluido?: () => void) => void
  retentarItem: (id: string, onItemConcluido?: () => void) => void
  retentarTodosErros: (onItemConcluido?: () => void) => void
  setPainelAberto: (aberto: boolean) => void
  togglePainel: () => void

  // Processamento Sequencial
  processarFila: (onItemConcluido?: () => void) => Promise<void>
}

// Callback global para atualizar listas quando um download finalizar
let callbackConclusaoGlobal: (() => void) | null = null

export const useFilaDownloadsStore = create<FilaDownloadsState>()(
  persist(
    (set, get) => ({
      itens: [],
      pausado: false,
      painelAberto: true,
      processandoAtivo: false,
      concluidosLote: 0,

      setPainelAberto: (aberto) => set({ painelAberto: aberto }),
      togglePainel: () => set((state) => ({ painelAberto: !state.painelAberto })),

      adicionarUrls: (urls, categoriaId = null, nomeCategoria, onItemConcluido) => {
        if (onItemConcluido) {
          callbackConclusaoGlobal = onItemConcluido
        }

        const novosItens: ItemFilaDownload[] = []
        // Ignora links repetidos no mesmo envio e os que já estão aguardando ou baixando
        const urlsAtivas = new Set(
          get()
            .itens.filter((it) => it.status === 'pendente' || it.status === 'baixando')
            .map((it) => it.url)
        )
        const urlsLimpos = [...new Set(urls.map((u) => u.trim()).filter(Boolean))].filter(
          (u) => !urlsAtivas.has(u)
        )

        for (const url of urlsLimpos) {
          // Identifica a plataforma do link
          const plataforma: PlataformaDetectada = identificarPlataforma(url) || {
            id: 'web',
            nome: 'Vídeo Web',
            icone: Globe,
            colorPalette: 'gray',
            conhecido: false,
          }

          novosItens.push({
            id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            url,
            categoriaId: categoriaId || null,
            nomeCategoria,
            status: 'pendente',
            plataforma,
            adicionadoEm: Date.now(),
          })
        }

        if (novosItens.length === 0) {
          if (urls.some((u) => u.trim())) {
            addToast({ title: 'Esse link já está na fila de downloads.', color: 'info' })
          }
          return 0
        }

        const urlsNovas = new Set(novosItens.map((it) => it.url))
        set((state) => ({
          // Um lote novo (fila sem nada pendente ou baixando) zera o progresso
          concluidosLote: urlsAtivas.size === 0 ? 0 : state.concluidosLote,
          // Uma nova tentativa substitui o item com erro do mesmo link
          itens: [
            ...state.itens.filter((it) => !(it.status === 'erro' && urlsNovas.has(it.url))),
            ...novosItens,
          ],
          painelAberto: true,
        }))

        addToast({
          title:
            novosItens.length === 1
              ? 'Vídeo adicionado à fila de downloads!'
              : `${novosItens.length} vídeos adicionados à fila de downloads!`,
          color: 'primary',
        })

        // Inicia o processamento automático da fila
        setTimeout(() => {
          get().processarFila(callbackConclusaoGlobal ?? undefined)
        }, 50)

        return novosItens.length
      },

      removerItem: (id) => {
        set((state) => ({
          itens: state.itens.filter((item) => item.id !== id),
        }))
      },

      limparErros: () => {
        set((state) => ({
          itens: state.itens.filter((item) => item.status !== 'erro'),
        }))
      },

      limparTudo: () => {
        set({ itens: [], concluidosLote: 0 })
      },

      pausar: () => {
        set({ pausado: true })
        addToast({ title: 'Fila de downloads pausada.', color: 'info' })
      },

      retomar: (onItemConcluido) => {
        if (onItemConcluido) {
          callbackConclusaoGlobal = onItemConcluido
        }
        set((state) => ({
          pausado: false,
          itens: state.processandoAtivo
            ? state.itens
            : state.itens.map((it) =>
                it.status === 'baixando' ? { ...it, status: 'pendente' } : it
              ),
        }))
        addToast({ title: 'Fila de downloads retomada!', color: 'primary' })
        setTimeout(() => {
          get().processarFila(callbackConclusaoGlobal ?? undefined)
        }, 50)
      },

      retentarItem: (id, onItemConcluido) => {
        if (onItemConcluido) {
          callbackConclusaoGlobal = onItemConcluido
        }
        set((state) => ({
          itens: state.itens.map((item) =>
            item.id === id ? { ...item, status: 'pendente', erro: undefined } : item
          ),
        }))
        setTimeout(() => {
          get().processarFila(callbackConclusaoGlobal ?? undefined)
        }, 50)
      },

      retentarTodosErros: (onItemConcluido) => {
        if (onItemConcluido) {
          callbackConclusaoGlobal = onItemConcluido
        }
        set((state) => ({
          itens: state.itens.map((item) =>
            item.status === 'erro' ? { ...item, status: 'pendente', erro: undefined } : item
          ),
        }))
        setTimeout(() => {
          get().processarFila(callbackConclusaoGlobal ?? undefined)
        }, 50)
      },

      processarFila: async (onItemConcluido) => {
        const state = get()

        if (onItemConcluido) {
          callbackConclusaoGlobal = onItemConcluido
        }

        if (state.pausado || state.processandoAtivo) {
          return
        }

        // Se processandoAtivo é false mas algum item ficou órfão como 'baixando', recupera como 'pendente'
        const temItemBaixandoOrfao = state.itens.some((it) => it.status === 'baixando')
        if (temItemBaixandoOrfao) {
          set((s) => ({
            itens: s.itens.map((it) =>
              it.status === 'baixando' ? { ...it, status: 'pendente' } : it
            ),
          }))
        }

        // Pega o próximo item pendente
        const proximo = get().itens.find((it) => it.status === 'pendente')
        if (!proximo) {
          set({ processandoAtivo: false })
          return
        }

        set({ processandoAtivo: true })

        // Marca como 'baixando'
        set((s) => ({
          itens: s.itens.map((it) =>
            it.id === proximo.id ? { ...it, status: 'baixando', iniciadoEm: Date.now() } : it
          ),
        }))

        try {
          const registrarPedido = (pedidoId: string | undefined) =>
            set((s) => ({
              itens: s.itens.map((it) => (it.id === proximo.id ? { ...it, pedidoId } : it)),
            }))

          const iniciarPedido = async () => {
            const criado = await criarPedidoDownload({
              url: proximo.url,
              categoriaId: proximo.categoriaId,
            })
            registrarPedido(criado.id)
            return criado.id
          }

          let resposta: PedidoDownloadResposta
          try {
            resposta = await aguardarPedidoDownload(
              consultarPedidoDownload,
              proximo.pedidoId ?? (await iniciarPedido())
            )
          } catch (erro) {
            if (!(erro instanceof PedidoDownloadExpiradoError) || !proximo.pedidoId) throw erro
            resposta = await aguardarPedidoDownload(consultarPedidoDownload, await iniciarPedido())
          }

          const titulo = resposta.titulo || 'Vídeo'

          // Concluído sai da fila; o vídeo já aparece na lista de downloads
          set((s) => ({
            itens: s.itens.filter((it) => it.id !== proximo.id),
            concluidosLote: s.concluidosLote + 1,
          }))

          addToast({
            title: `Download concluído: ${titulo}`,
            color: 'success',
          })

          // Notifica a lista de downloads para atualizar
          if (callbackConclusaoGlobal) {
            callbackConclusaoGlobal()
          }
        } catch (error: any) {
          const mensagemErro =
            error?.response?.data?.error ||
            error?.response?.data?.message ||
            error?.response?.data?.detalhes ||
            error?.message ||
            'Falha no download do vídeo'

          set((s) => ({
            itens: s.itens.map((it) =>
              it.id === proximo.id
                ? {
                    ...it,
                    status: 'erro',
                    pedidoId: undefined,
                    erro: mensagemErro,
                    finalizadoEm: Date.now(),
                  }
                : it
            ),
          }))

          addToast({
            title: `Erro ao baixar (${proximo.plataforma.nome}): ${mensagemErro}`,
            color: 'danger',
          })
        } finally {
          set({ processandoAtivo: false })

          // Continua automaticamente para o próximo item
          setTimeout(() => {
            get().processarFila(callbackConclusaoGlobal ?? undefined)
          }, 200)
        }
      },
    }),
    {
      name: 'cirqueirax-fila-downloads-v2',
      partialize: (state) => ({
        // Reseta qualquer item que estivesse travado como 'baixando' para 'pendente'
        // e garante que nenhum objeto de componente React seja persistido no JSON
        itens: state.itens.map((it) => ({
          ...it,
          status: it.status === 'baixando' ? ('pendente' as const) : it.status,
          plataforma: it.plataforma
            ? {
                id: it.plataforma.id,
                nome: it.plataforma.nome,
                colorPalette: it.plataforma.colorPalette,
                conhecido: it.plataforma.conhecido,
                icone: undefined as any,
              }
            : it.plataforma,
        })),
        pausado: state.pausado,
        painelAberto: state.painelAberto,
      }),
      // Descarta itens "concluido" que versões anteriores deixaram salvos no navegador
      merge: (persistido, atual) => {
        const estado = (persistido ?? {}) as Partial<FilaDownloadsState>
        return {
          ...atual,
          ...estado,
          itens: (estado.itens ?? []).filter((it) => (it.status as string) !== 'concluido'),
        }
      },
    }
  )
)
