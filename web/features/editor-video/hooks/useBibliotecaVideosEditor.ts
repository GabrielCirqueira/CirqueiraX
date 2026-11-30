import { addToast } from '@/shared/ui/toaster'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  detalharMidiaVideo,
  excluirProjetoEditorVideo,
  listarProjetosEditorVideo,
  listarVideosBiblioteca,
  renomearProjetoEditorVideo,
} from '../api'

export const CHAVE_PROJETOS_EDITOR_VIDEO = ['editor-video', 'projetos'] as const

export function useVideosBibliotecaEditor(busca: string, habilitado: boolean) {
  return useQuery({
    queryKey: ['editor-video', 'biblioteca', busca],
    queryFn: () => listarVideosBiblioteca(busca),
    enabled: habilitado,
    staleTime: 30_000,
  })
}

export function useProjetosEditorVideo(busca: string, habilitado: boolean) {
  return useQuery({
    queryKey: [...CHAVE_PROJETOS_EDITOR_VIDEO, busca],
    queryFn: () => listarProjetosEditorVideo(busca),
    enabled: habilitado,
    staleTime: 20_000,
  })
}

export function useExcluirProjetoEditorVideo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (uuid: string) => excluirProjetoEditorVideo(uuid),
    onSuccess: () => {
      queryClient
        .invalidateQueries({ queryKey: CHAVE_PROJETOS_EDITOR_VIDEO })
        .catch(() => undefined)
      addToast({ title: 'Vídeo editado excluído.', color: 'success' })
    },
    onError: () => {
      addToast({ title: 'Não foi possível excluir o vídeo editado.', color: 'danger' })
    },
  })
}

export function useRenomearProjetoEditorVideo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ uuid, titulo }: { uuid: string; titulo: string }) =>
      renomearProjetoEditorVideo(uuid, titulo),
    onSuccess: () => {
      queryClient
        .invalidateQueries({ queryKey: CHAVE_PROJETOS_EDITOR_VIDEO })
        .catch(() => undefined)
      addToast({ title: 'Título atualizado.', color: 'success' })
    },
    onError: () => {
      addToast({ title: 'Não foi possível renomear o projeto.', color: 'danger' })
    },
  })
}

export function useMidiaInicialEditorVideo(uuid: string | null) {
  return useQuery({
    queryKey: ['editor-video', 'midia-origem', uuid],
    queryFn: () => detalharMidiaVideo(uuid as string),
    enabled: Boolean(uuid),
    staleTime: 60_000,
    retry: false,
  })
}
