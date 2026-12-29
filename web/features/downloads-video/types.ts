export type StatusMediaItem =
  | 'baixando'
  | 'recebido'
  | 'em_fila'
  | 'sem_categoria'
  | 'classificado'
  | 'distribuindo'
  | 'distribuido_local'
  | 'enviando_google_fotos'
  | 'concluido'
  | 'erro'
  | 'arquivo_removido'
  | 'arquivo_expurgado'

export type OrigemMedia = 'print_empresa' | 'print_pessoal' | 'bot_telegram' | 'download' | 'manual'

export type PlataformaVideo = 'youtube' | 'tiktok' | 'twitter' | 'instagram' | 'facebook' | 'outros'

export interface MetadataVideo {
  titulo?: string
  uploader?: string
  duracao?: number
  thumbnail?: string
  plataforma?: string
  url_original?: string
  data?: string
  [key: string]: unknown
}

export interface CategoriaVinculada {
  uuid: string
  nome?: string
  pastaLocal?: string
  googlePhotosAlbumId?: string | null
}

export interface MediaItem {
  uuid: string
  hash: string
  origem: OrigemMedia
  origemDescricao: string
  status: StatusMediaItem
  statusDescricao: string
  caminhoLocal: string | null
  googlePhotosMediaId: string | null
  isEnviadoGoogleFotos?: boolean
  isDuplicado?: boolean
  tamanhoBytes?: number | null
  categoriaId: string | null
  categoria: CategoriaVinculada | null
  thumbnailUrl: string | null
  metadata: MetadataVideo
  erroMotivo: string | null
  historicoStatus: Array<{ de?: string; para: string; em: string }>
  criadoEm: string
  atualizadoEm: string
}

export interface FiltrosMediaItem {
  status?: string
  origem?: string
  tipo?: string
  categoriaId?: string
  busca?: string
  ordenacao?: string
  direcao?: 'ASC' | 'DESC'
  pagina?: number
  porPagina?: number
}

export interface PedidoDownloadInput {
  url: string
  categoriaId?: string | null
}

export interface CategoriaOpcao {
  uuid: string
  nome: string
  pastaLocal?: string
  googlePhotosAlbumId?: string | null
}

export type StatusPedidoDownload = 'na_fila' | 'baixando' | 'concluido' | 'erro'

export interface PedidoDownloadResposta {
  id: string
  url: string
  status: StatusPedidoDownload
  erro: string | null
  titulo: string | null
  mediaItemUuid: string | null
  criadoEm: string
  atualizadoEm: string
}

export interface CategorizarLoteInput {
  uuids: string[]
  categoriaId: string
}

export interface RebaixarLoteInput {
  uuids: string[]
}

export interface RemoverCategoriaLoteInput {
  uuids: string[]
}

export interface ApagarLoteInput {
  uuids: string[]
}

export interface ApagarLoteResposta {
  removidos: string[]
  total: number
}

export interface AtualizarMetadataInput {
  titulo?: string
  uploader?: string
  data?: string
  duracao?: number
  thumbnail?: string
  metadata?: Record<string, unknown>
}

export interface ItemDistribuicaoHorario {
  uuid: string
  data: string
}

export interface DistribuirHorariosLoteInput {
  itens: ItemDistribuicaoHorario[]
}
