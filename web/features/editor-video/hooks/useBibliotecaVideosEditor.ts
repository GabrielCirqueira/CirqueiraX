import { useQuery } from '@tanstack/react-query'
import { detalharMidiaVideo, listarVideosBiblioteca } from '../api'

export function useVideosBibliotecaEditor(busca: string, habilitado: boolean) {
  return useQuery({
    queryKey: ['editor-video', 'biblioteca', busca],
    queryFn: () => listarVideosBiblioteca(busca),
    enabled: habilitado,
    staleTime: 30_000,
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
