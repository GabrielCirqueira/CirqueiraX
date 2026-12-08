import { extrairMensagemErroApi } from '@/features/youtube-music/utils'
import { addToast } from '@/shared/components/ui/toaster'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { obterPreferenciasLetraPainel, salvarPreferenciasLetraPainel } from '../api'
import type { PreferenciasLetraPainel } from '../types'

const CHAVE_PREFERENCIAS = ['letra-painel', 'preferencias'] as const

export function usePreferenciasLetraPainel() {
  return useQuery({ queryKey: CHAVE_PREFERENCIAS, queryFn: obterPreferenciasLetraPainel })
}

export function useSalvarPreferenciasLetraPainel() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: salvarPreferenciasLetraPainel,
    scope: { id: 'preferencias-letra-painel' },
    onMutate: (mudanca) => {
      queryClient.setQueryData<PreferenciasLetraPainel>(CHAVE_PREFERENCIAS, (atual) =>
        atual ? { ...atual, ...mudanca } : atual
      )
    },
    onError: (erro: unknown) => {
      queryClient.invalidateQueries({ queryKey: CHAVE_PREFERENCIAS })
      addToast({
        title: 'Não foi possível salvar',
        description: extrairMensagemErroApi(erro, 'Tente novamente em instantes.'),
        type: 'error',
      })
    },
  })
}
