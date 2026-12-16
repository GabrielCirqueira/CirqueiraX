import { addToast } from '@/shared/components/ui/toaster'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apagarProjetoMidias, listarProjetosMidias, renomearProjetoMidias } from '../api'

const CHAVE_PROJETOS = ['editor-midias-projetos']

export function useProjetosMidias() {
  return useQuery({
    queryKey: CHAVE_PROJETOS,
    queryFn: listarProjetosMidias,
    staleTime: 0,
  })
}

export function useApagarProjetoMidias() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: apagarProjetoMidias,
    onSuccess: () => {
      addToast({ title: 'Projeto apagado', color: 'success' })
      return queryClient.invalidateQueries({ queryKey: CHAVE_PROJETOS })
    },
    onError: () => addToast({ title: 'Não foi possível apagar o projeto', color: 'danger' }),
  })
}

export function useRenomearProjetoMidias() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ uuid, titulo }: { uuid: string; titulo: string }) =>
      renomearProjetoMidias(uuid, titulo),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CHAVE_PROJETOS }),
    onError: () => addToast({ title: 'Não foi possível renomear o projeto', color: 'danger' }),
  })
}
