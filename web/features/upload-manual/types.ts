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

/** De onde veio a data: nome do arquivo, data de modificação do arquivo ou escolhida na tela. */
export type FonteDataFila = 'nome' | 'arquivo' | 'manual'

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
  /** "YYYY-MM-DD HH:mm:ss" no horário local */
  dataCaptura: string
  fonteData: FonteDataFila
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
