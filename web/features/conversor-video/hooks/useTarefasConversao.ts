import { addToast } from '@/shared/components/ui/toaster'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listarTarefasConversao, removerTarefaConversao, solicitarConversao } from '../api'
import type { EspecificacaoConversao, TarefaConversao } from '../types'
import { extrairMensagemErro } from '../utils/envioEmPartes'

const CHAVE_TAREFAS = ['conversor-video', 'tarefas']
const INTERVALO_CONSULTA_MS = 3000

function haTarefaEmAndamento(tarefas: TarefaConversao[] | undefined): boolean {
  return (tarefas ?? []).some(
    (tarefa) => tarefa.status === 'na_fila' || tarefa.status === 'processando'
  )
}

export function useTarefasConversao() {
  return useQuery({
    queryKey: CHAVE_TAREFAS,
    queryFn: listarTarefasConversao,
    refetchInterval: (consulta) =>
      haTarefaEmAndamento(consulta.state.data) ? INTERVALO_CONSULTA_MS : false,
    refetchOnWindowFocus: true,
  })
}

export function useAtualizarTarefasConversao() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: CHAVE_TAREFAS })
}

export function useIniciarConversoes() {
  const atualizar = useAtualizarTarefasConversao()

  return useMutation({
    mutationFn: async (entrada: { ids: string[]; especificacao: EspecificacaoConversao }) => {
      const resultados = await Promise.allSettled(
        entrada.ids.map((id) => solicitarConversao(id, entrada.especificacao))
      )
      const falhas = resultados.filter((resultado) => resultado.status === 'rejected')
      falhas.forEach((falha) =>
        addToast({
          title: 'Não foi possível converter',
          description: extrairMensagemErro((falha as PromiseRejectedResult).reason),
          type: 'error',
        })
      )
      return { total: entrada.ids.length, falhas: falhas.length }
    },
    onSuccess: ({ total, falhas }) => {
      const iniciadas = total - falhas
      if (iniciadas > 0) {
        addToast({
          title: iniciadas === 1 ? 'Conversão iniciada' : `${iniciadas} conversões iniciadas`,
          description: 'Você pode acompanhar o andamento aqui, mesmo recarregando a página.',
          type: 'success',
        })
      }
    },
    onSettled: atualizar,
  })
}

export function useRemoverTarefaConversao() {
  const atualizar = useAtualizarTarefasConversao()

  return useMutation({
    mutationFn: removerTarefaConversao,
    onError: (erro) =>
      addToast({
        title: 'Não foi possível remover',
        description: extrairMensagemErro(erro),
        type: 'error',
      }),
    onSettled: atualizar,
  })
}
