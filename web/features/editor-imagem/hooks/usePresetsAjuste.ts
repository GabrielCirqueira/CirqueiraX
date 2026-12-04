import { addToast } from '@/shared/components/ui/toaster'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import {
  apagarPresetAjuste,
  atualizarPresetAjuste,
  criarPresetAjuste,
  listarPresetsAjuste,
} from '../api'
import type { PresetAjusteImagem, SalvarPresetAjusteInput } from '../types'
import { normalizarAjustesImagem } from '../utils/ajustesImagem'

const CHAVE_PRESETS = ['editor-imagem', 'presets-ajuste'] as const
const TEMPO_CACHE_MS = 5 * 60 * 1000

function mensagemErro(erro: unknown, padrao: string): string {
  if (!axios.isAxiosError(erro)) return padrao
  const corpo = erro.response?.data as { error?: string; message?: string } | undefined
  return corpo?.error ?? corpo?.message ?? padrao
}

export function usePresetsAjuste() {
  const queryClient = useQueryClient()

  const consulta = useQuery({
    queryKey: CHAVE_PRESETS,
    staleTime: TEMPO_CACHE_MS,
    queryFn: async () =>
      (await listarPresetsAjuste()).map((preset) => ({
        ...preset,
        ajustes: normalizarAjustesImagem(preset.ajustes),
      })),
  })

  function atualizarCache(preset: PresetAjusteImagem) {
    queryClient.setQueryData<PresetAjusteImagem[]>(CHAVE_PRESETS, (atuais = []) =>
      [
        ...atuais.filter((item) => item.uuid !== preset.uuid),
        { ...preset, ajustes: normalizarAjustesImagem(preset.ajustes) },
      ].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
    )
  }

  const criar = useMutation({
    mutationFn: (entrada: SalvarPresetAjusteInput) => criarPresetAjuste(entrada),
    onSuccess: (preset) => {
      atualizarCache(preset)
      addToast({ title: `Ajustes "${preset.nome}" salvos`, color: 'success' })
    },
    onError: (erro) =>
      addToast({
        title: 'Não foi possível salvar os ajustes',
        description: mensagemErro(erro, 'Tente de novo.'),
        color: 'danger',
      }),
  })

  const atualizar = useMutation({
    mutationFn: ({ uuid, entrada }: { uuid: string; entrada: SalvarPresetAjusteInput }) =>
      atualizarPresetAjuste(uuid, entrada),
    onSuccess: (preset) => {
      atualizarCache(preset)
      addToast({ title: `Ajustes "${preset.nome}" atualizados`, color: 'success' })
    },
    onError: (erro) =>
      addToast({
        title: 'Não foi possível atualizar os ajustes',
        description: mensagemErro(erro, 'Tente de novo.'),
        color: 'danger',
      }),
  })

  const apagar = useMutation({
    mutationFn: (uuid: string) => apagarPresetAjuste(uuid),
    onSuccess: (_, uuid) =>
      queryClient.setQueryData<PresetAjusteImagem[]>(CHAVE_PRESETS, (atuais = []) =>
        atuais.filter((item) => item.uuid !== uuid)
      ),
    onError: (erro) =>
      addToast({
        title: 'Não foi possível apagar',
        description: mensagemErro(erro, 'Tente de novo.'),
        color: 'danger',
      }),
  })

  return {
    presets: consulta.data ?? [],
    carregando: consulta.isLoading,
    criar,
    atualizar,
    apagar,
  }
}
