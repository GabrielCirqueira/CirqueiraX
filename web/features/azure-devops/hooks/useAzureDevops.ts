import { addToast } from '@/shared/components/ui/toaster'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  conectarAzureDevops,
  desconectarAzureDevops,
  explorarItemAzureDevops,
  obterStatusAzureDevops,
} from '../api'
import type { ConectarAzureDevopsPayload, ItemAzureDevops } from '../types'
import {
  type FormatoCopia,
  type FormatoExportacao,
  baixarArquivo,
  extrairMensagemErroApi,
  gerarConteudo,
  gerarConteudoCopia,
  nomeArquivoExportacao,
  rotuloFormatoCopia,
} from '../utils'
import { AZURE_DEVOPS_QUERY_KEYS } from './chavesQueryAzureDevops'

const TEMPO_STATUS_FRESCO_MS = 60_000
const DURACAO_TOAST_CURTO_MS = 2000

export function useStatusAzureDevops() {
  return useQuery({
    queryKey: AZURE_DEVOPS_QUERY_KEYS.status,
    queryFn: obterStatusAzureDevops,
    staleTime: TEMPO_STATUS_FRESCO_MS,
  })
}

export function useConectarAzureDevops() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: ConectarAzureDevopsPayload) => conectarAzureDevops(payload),
    onSuccess: (status) => {
      queryClient.setQueryData(AZURE_DEVOPS_QUERY_KEYS.status, status)
      addToast({
        title: 'Azure DevOps conectado',
        description: status.nomeUsuario
          ? `Token de ${status.nomeUsuario} na organização ${status.organizacao}.`
          : `Organização ${status.organizacao} conectada.`,
        type: 'success',
      })
    },
    onError: (erro) => {
      addToast({
        title: 'Não foi possível conectar',
        description: extrairMensagemErroApi(erro, 'Confira a organização e o token.'),
        type: 'error',
      })
    },
  })
}

export function useDesconectarAzureDevops() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: desconectarAzureDevops,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AZURE_DEVOPS_QUERY_KEYS.todas })
      addToast({
        title: 'Azure DevOps desconectado',
        description: 'O token foi apagado do servidor.',
        type: 'success',
      })
    },
    onError: (erro) => {
      addToast({
        title: 'Não foi possível desconectar',
        description: extrairMensagemErroApi(erro, 'Tente novamente em instantes.'),
        type: 'error',
      })
    },
  })
}

export function useExplorarAzureDevops() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (referencia: string) => explorarItemAzureDevops(referencia),
    onSuccess: (arvore) => {
      queryClient.invalidateQueries({ queryKey: AZURE_DEVOPS_QUERY_KEYS.status })
      if (arvore.truncado) {
        addToast({
          title: 'Árvore grande demais',
          description: `Mostrando ${arvore.itens.length} de ${arvore.totalEncontrado} itens. Busque um item mais abaixo na hierarquia para ver o resto.`,
          type: 'warning',
        })
      }
    },
    onError: (erro) => {
      addToast({
        title: 'Não foi possível buscar o item',
        description: extrairMensagemErroApi(erro, 'Tente novamente em instantes.'),
        type: 'error',
      })
    },
  })
}

export function useCopiarTextoAzureDevops() {
  return async function copiar(texto: string, descricao: string) {
    try {
      await navigator.clipboard.writeText(texto)
      addToast({
        title: 'Copiado',
        description: descricao,
        type: 'success',
        duration: DURACAO_TOAST_CURTO_MS,
      })
    } catch {
      addToast({
        title: 'Não foi possível copiar',
        description: 'Seu navegador bloqueou a área de transferência.',
        type: 'error',
      })
    }
  }
}

export function useExportarItensAzureDevops() {
  function exportar(
    itens: ItemAzureDevops[],
    todos: ItemAzureDevops[],
    raiz: number,
    formato: FormatoExportacao
  ) {
    if (itens.length === 0) {
      addToast({
        title: 'Nada para exportar',
        description: 'Nenhum item passa pelos filtros atuais.',
        type: 'warning',
      })
      return
    }
    baixarArquivo(
      gerarConteudo(itens, formato, todos),
      nomeArquivoExportacao(raiz, formato),
      formato
    )
    addToast({
      title: 'Arquivo gerado',
      description: `${itens.length} ${itens.length === 1 ? 'item exportado' : 'itens exportados'}.`,
      type: 'success',
      duration: DURACAO_TOAST_CURTO_MS,
    })
  }

  return { exportar }
}

export function useCopiarItensAzureDevops() {
  const copiar = useCopiarTextoAzureDevops()

  return function copiarItens(
    itens: ItemAzureDevops[],
    todos: ItemAzureDevops[],
    formato: FormatoCopia
  ) {
    if (itens.length === 0) {
      addToast({
        title: 'Nada para copiar',
        description: 'Nenhum item passa pelos filtros atuais.',
        type: 'warning',
      })
      return
    }
    const quantidade = itens.length === 1 ? '1 item copiado' : `${itens.length} itens copiados`
    void copiar(
      gerarConteudoCopia(itens, formato, todos),
      `${quantidade} em ${rotuloFormatoCopia(formato)}.`
    )
  }
}
