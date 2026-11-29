import type { MediaItem } from '@/features/downloads-video/types'

export type ModoExportacaoVideo = 'unir' | 'separar'

export type StatusSessaoEditorVideo =
  | 'recebendo'
  | 'pronto'
  | 'na_fila'
  | 'renderizando'
  | 'concluido'
  | 'erro'

export type RotacaoVideo = 0 | 90 | 180 | 270

export type VelocidadeVideo = 0.5 | 0.75 | 1 | 1.25 | 1.5 | 2

export interface AjustesVideo {
  brilho: number
  contraste: number
  saturacao: number
  exposicao: number
  matiz: number
  nitidez: number
  pretoEBranco: boolean
  sepia: boolean
  rotacao: RotacaoVideo
  espelharHorizontal: boolean
  espelharVertical: boolean
  volume: number
  mudo: boolean
  velocidade: VelocidadeVideo
}

export interface TrechoVideo {
  id: string
  inicioSegundos: number
  fimSegundos: number
  nomeArquivo: string
  dataCaptura: string
}

export interface PresetCorVideo {
  id: string
  rotulo: string
  ajustes: Partial<AjustesVideo>
}

export interface SessaoEditorVideoServidor {
  id: string
  nome: string
  status: StatusSessaoEditorVideo
  tamanhoBytes: number
  tamanhoParteBytes: number
  totalPartes: number
  partesRecebidas: number[]
  mediaItemOrigemUuid: string | null
  duracaoSegundos: number | null
  largura: number | null
  altura: number | null
  temAudio: boolean
  codecVideo: string | null
  progresso: number
  etapa: string | null
  clipeAtual: number
  totalClipes: number
  midiasGeradas: MediaItem[]
  erro: string | null
}

export interface OrigemVideoEditor {
  tipo: 'arquivo' | 'midia'
  nome: string
  tamanhoBytes: number
  tipoMime: string
  urlPreview: string
  arquivoLocal: File | null
  mediaItemOrigem: MediaItem | null
  dataSugeridaIso: string
}

export interface DadosExportacaoVideo {
  modo: ModoExportacaoVideo
  nomeBase: string
  categoriaId: string | null
  dataCaptura: string
  intervaloMinutosClipes: number
}

export interface ProgressoUploadVideo {
  status: 'ocioso' | 'enviando' | 'concluido' | 'erro'
  bytesEnviados: number
  totalBytes: number
  erro: string | null
}
