import { extrairMensagemErroApi } from '@/features/youtube-music/utils'
import { addToast } from '@/shared/components/ui/toaster'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { gerarTokenLetraPainel, listarTokensLetraPainel, revogarTokenLetraPainel } from '../api'

const CHAVE_TOKENS = ['letra-painel', 'tokens'] as const

function avisarErro(titulo: string, erro: unknown) {
  addToast({
    title: titulo,
    description: extrairMensagemErroApi(erro, 'Tente novamente em instantes.'),
    type: 'error',
  })
}

export function useTokensLetraPainel() {
  return useQuery({ queryKey: CHAVE_TOKENS, queryFn: listarTokensLetraPainel, staleTime: 30_000 })
}

export function useGerarTokenLetraPainel() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: gerarTokenLetraPainel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHAVE_TOKENS })
      addToast({
        title: 'Token gerado',
        description: 'Copie agora e cole no instalador. Ele não aparece de novo.',
        type: 'success',
      })
    },
    onError: (erro: unknown) => avisarErro('Não foi possível gerar o token', erro),
  })
}

export function useRevogarTokenLetraPainel() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: revogarTokenLetraPainel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHAVE_TOKENS })
      addToast({
        title: 'Aparelho removido',
        description: 'Esse computador não recebe mais letras.',
        type: 'success',
      })
    },
    onError: (erro: unknown) => avisarErro('Não foi possível remover', erro),
  })
}

export function useCopiarTextoLetraPainel() {
  return useMutation({
    mutationFn: (texto: string) => navigator.clipboard.writeText(texto),
    onSuccess: () => addToast({ title: 'Copiado', type: 'success' }),
    onError: () =>
      addToast({
        title: 'Não foi possível copiar',
        description: 'Selecione o texto e copie manualmente.',
        type: 'error',
      }),
  })
}
