import { api } from '@/config/api'
import type { MediaItem } from '@/features/downloads-video/types'
import type { RespostaApi, RespostaPaginada } from '@/shared/types/api'
import type {
  PaginaProjetosImagem,
  PresetAjusteImagem,
  ProjetoEditorImagemDetalhe,
  ProjetoEditorImagemResumo,
  SalvarEdicaoInput,
  SalvarPresetAjusteInput,
  SalvarProjetoImagemInput,
} from './types'

export async function salvarEdicaoImagem({
  arquivo,
  nomeArquivo,
  categoriaId,
  mediaItemOrigemUuid,
  dataCaptura,
  signal,
}: SalvarEdicaoInput): Promise<MediaItem> {
  const formulario = new FormData()
  formulario.append('arquivo', arquivo, nomeArquivo)
  formulario.append('nomeArquivo', nomeArquivo)
  if (categoriaId) formulario.append('categoriaId', categoriaId)
  if (mediaItemOrigemUuid) formulario.append('mediaItemOrigemUuid', mediaItemOrigemUuid)
  if (dataCaptura) formulario.append('dataCaptura', dataCaptura)

  const { data } = await api.post<RespostaApi<MediaItem>>(
    '/api/v1/media-itens/edicoes',
    formulario,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      signal,
    }
  )
  return data.data
}

const ROTA_PRESETS_AJUSTE = '/api/v1/editor-imagem/presets-ajuste'

export async function listarPresetsAjuste(): Promise<PresetAjusteImagem[]> {
  const { data } = await api.get<RespostaApi<PresetAjusteImagem[]>>(ROTA_PRESETS_AJUSTE)
  return data.data
}

export async function criarPresetAjuste(
  entrada: SalvarPresetAjusteInput
): Promise<PresetAjusteImagem> {
  const { data } = await api.post<RespostaApi<PresetAjusteImagem>>(ROTA_PRESETS_AJUSTE, entrada)
  return data.data
}

export async function atualizarPresetAjuste(
  uuid: string,
  entrada: SalvarPresetAjusteInput
): Promise<PresetAjusteImagem> {
  const { data } = await api.put<RespostaApi<PresetAjusteImagem>>(
    `${ROTA_PRESETS_AJUSTE}/${uuid}`,
    entrada
  )
  return data.data
}

export async function apagarPresetAjuste(uuid: string): Promise<void> {
  await api.delete(`${ROTA_PRESETS_AJUSTE}/${uuid}`)
}

export async function detalharMidiaParaEdicao(uuid: string): Promise<MediaItem> {
  const { data } = await api.get<RespostaApi<MediaItem>>(`/api/v1/media-itens/${uuid}`)
  return data.data
}

export async function baixarArquivoDaMidia(uuid: string): Promise<Blob> {
  const { data } = await api.get<Blob>(`/api/v1/media-itens/${uuid}/stream`, {
    responseType: 'blob',
  })
  return data
}

export async function listarProjetosImagem(
  pagina: number,
  limite: number,
  busca?: string
): Promise<PaginaProjetosImagem> {
  const { data } = await api.get<RespostaPaginada<ProjetoEditorImagemResumo>>(
    '/api/v1/editor-imagem/projetos',
    {
      params: {
        pagina,
        limite,
        busca: busca?.trim() || undefined,
      },
    }
  )
  return {
    itens: data.data,
    total: data.total,
    pagina: data.pagina,
    limite: data.porPagina,
    totalPaginas: Math.max(1, Math.ceil(data.total / Math.max(1, data.porPagina))),
  }
}

export async function detalharProjetoImagem(uuid: string): Promise<ProjetoEditorImagemDetalhe> {
  const { data } = await api.get<RespostaApi<ProjetoEditorImagemDetalhe>>(
    `/api/v1/editor-imagem/projetos/${uuid}`
  )
  return data.data
}

export async function salvarProjetoImagem(
  entrada: SalvarProjetoImagemInput
): Promise<ProjetoEditorImagemDetalhe> {
  const formulario = new FormData()
  formulario.append('titulo', entrada.titulo)
  formulario.append('estadoCena', JSON.stringify(entrada.estadoCena))
  formulario.append('manterImagemBase', entrada.manterImagemBase ? '1' : '0')
  if (entrada.mediaItemOrigemUuid) {
    formulario.append('mediaItemOrigemUuid', entrada.mediaItemOrigemUuid)
  }
  formulario.append('miniatura', entrada.miniatura, 'miniatura.png')
  if (entrada.imagemBase) {
    formulario.append('imagemBase', entrada.imagemBase, 'base.png')
  }
  for (const [imagemId, blob] of Object.entries(entrada.camadasNovas)) {
    formulario.append(`camadas[${imagemId}]`, blob, `camada_${imagemId}.png`)
  }

  const rota = entrada.projetoUuid
    ? `/api/v1/editor-imagem/projetos/${entrada.projetoUuid}`
    : '/api/v1/editor-imagem/projetos'

  const { data } = await api.post<RespostaApi<ProjetoEditorImagemDetalhe>>(rota, formulario, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data.data
}

export async function renomearProjetoImagem(
  uuid: string,
  titulo: string
): Promise<ProjetoEditorImagemResumo> {
  const { data } = await api.patch<RespostaApi<ProjetoEditorImagemResumo>>(
    `/api/v1/editor-imagem/projetos/${uuid}/titulo`,
    { titulo }
  )
  return data.data
}

export async function duplicarProjetoImagem(uuid: string): Promise<ProjetoEditorImagemResumo> {
  const { data } = await api.post<RespostaApi<ProjetoEditorImagemResumo>>(
    `/api/v1/editor-imagem/projetos/${uuid}/duplicar`
  )
  return data.data
}

export async function apagarProjetoImagem(uuid: string): Promise<void> {
  await api.delete(`/api/v1/editor-imagem/projetos/${uuid}`)
}

export async function baixarMiniaturaProjetoImagem(uuid: string): Promise<Blob> {
  const { data } = await api.get<Blob>(`/api/v1/editor-imagem/projetos/${uuid}/miniatura`, {
    responseType: 'blob',
  })
  return data
}

export async function baixarBaseProjetoImagem(uuid: string): Promise<Blob> {
  const { data } = await api.get<Blob>(`/api/v1/editor-imagem/projetos/${uuid}/base`, {
    responseType: 'blob',
  })
  return data
}

export async function baixarCamadaProjetoImagem(uuid: string, imagemId: string): Promise<Blob> {
  const { data } = await api.get<Blob>(
    `/api/v1/editor-imagem/projetos/${uuid}/camadas/${imagemId}`,
    {
      responseType: 'blob',
    }
  )
  return data
}
