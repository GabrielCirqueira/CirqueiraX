import type { AjustesVideo } from '@/features/editor-video/types'

export type FiltroTipoMidia = 'todas' | 'imagens' | 'videos'

export type SituacaoVideoLote = 'carregando' | 'pronto' | 'erro'

export interface VideoLote {
  id: string
  arquivo: File
  nome: string
  urlPreview: string
  miniatura: Blob | null
  miniaturaUrl: string | null
  duracaoSegundos: number
  inicioSegundos: number
  fimSegundos: number
  ajustes: AjustesVideo
  dataCaptura: string
  situacao: SituacaoVideoLote
  erro: string | null
}

export type EtapaExportacaoVideo = 'enviando' | 'na_fila' | 'renderizando' | 'concluido' | 'erro'

export interface ProgressoVideoExportacao {
  id: string
  nome: string
  etapa: EtapaExportacaoVideo
  percentual: number
  erro: string | null
}

export interface ProgressoExportacaoVideos {
  itens: ProgressoVideoExportacao[]
  finalizada: boolean
  cancelada: boolean
}
