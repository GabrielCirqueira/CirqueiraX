import { addToast } from '@/shared/components/ui/toaster'
import { useMutation } from '@tanstack/react-query'

export function useCopiarComando() {
  return useMutation({
    mutationFn: (texto: string) => navigator.clipboard.writeText(texto),
    onSuccess: () => addToast({ title: 'Comando copiado', type: 'success' }),
    onError: () =>
      addToast({
        title: 'Não foi possível copiar',
        description: 'Selecione o texto e copie manualmente.',
        type: 'error',
      }),
  })
}
