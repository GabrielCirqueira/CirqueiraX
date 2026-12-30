import type { AjustesImagem, FonteDataFotoLote } from '@/features/editor-imagem/types'
import type { AjustesVideo } from '@/features/editor-video/types'

export type FiltroTipoMidia = 'todas' | 'imagens' | 'videos'

export type SituacaoVideoLote = 'carregando' | 'pronto' | 'erro'

export interface OrigemServidorVideo {
  projetoUuid: string
  itemUuid: string
}

export interface VideoLote {
  id: string
  arquivo: File | null
  origemServidor: OrigemServidorVideo | null
  chaveOrigem: string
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

export type EtapaExportacaoVideo =
  | 'enviando'
  | 'na_fila'
  | 'renderizando'
  | 'reconectando'
  | 'concluido'
  | 'erro'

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

export type TipoItemProjeto = 'imagem' | 'video'

export interface EstadoItemProjeto {
  ajustes?: AjustesImagem | AjustesVideo
  dataCaptura?: string
  fonteData?: FonteDataFotoLote
  inicioSegundos?: number
  fimSegundos?: number
  duracaoSegundos?: number
}

export interface ItemProjetoServidor {
  uuid: string
  tipo: TipoItemProjeto
  nome: string
  tipoMime: string
  tamanhoBytes: number
  situacao: 'recebendo' | 'pronto'
  possuiEditado: boolean
  possuiMiniatura: boolean
  duracaoSegundos: number | null
  modificadoEmMs: number | null
  estado: EstadoItemProjeto
}

export interface ItemProjetoIniciado extends ItemProjetoServidor {
  tamanhoParteBytes: number
  totalPartes: number
}

export interface ProjetoMidiasResumo {
  uuid: string
  titulo: string
  totalImagens: number
  totalVideos: number
  capas: string[]
  criadoEm: string
  atualizadoEm: string
}

export interface ProjetoMidiasDetalhe extends ProjetoMidiasResumo {
  itens: ItemProjetoServidor[]
}

export type SituacaoSincronizacao = 'salvo' | 'pendente' | 'salvando' | 'enviando' | 'erro'

export interface ResumoSincronizacao {
  situacao: SituacaoSincronizacao
  enviando: number
  percentual: number
  falhas: number
}
