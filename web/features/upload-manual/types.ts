import type { MediaItem } from '@/features/downloads-video/types'

export type ItemUploadEstado =
  | 'pendente'
  | 'enviando'
  | 'processando'
  | 'sucesso'
  | 'duplicado'
  | 'erro'
  | 'cancelado'

export type TipoArquivoFila = 'foto' | 'video'

export type FiltroTipoFila = 'todos' | TipoArquivoFila

export interface ArquivoFilaUpload {
  id: string
  file: File
  nome: string
  tamanhoBytes: number
  tipoMime: string
  tipo: TipoArquivoFila
  previewUrl: string | null
  progresso: number
  bytesEnviados: number
  status: ItemUploadEstado
  mensagemErro: string | null
  ehDuplicado: boolean
  categoriaId: string | null
  mediaItem: MediaItem | null
}

export type StatusEnvioServidor = 'recebendo' | 'processando' | 'concluido' | 'duplicado' | 'erro'

export interface EnvioServidor {
  id: string
  status: StatusEnvioServidor
  tamanhoParteBytes: number
  totalPartes: number
  partesRecebidas: number[]
  erro: string | null
  mediaItem: MediaItem | null
}

export interface ResultadoUploadMediaItem {
  mediaItem: MediaItem
  ehDuplicado: boolean
}

export interface ResumoEnvioFila {
  total: number
  bytesTotais: number
  bytesEnviados: number
  velocidadeBps: number
  segundosRestantes: number | null
}
