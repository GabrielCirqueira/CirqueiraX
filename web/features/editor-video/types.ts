import type { MediaItem } from '@/features/downloads-video/types'

export type ModoExportacaoVideo = 'unir' | 'separar'

export type AbaFerramentaVideo = 'cor' | 'cortes' | 'quadro' | 'audio'

export type ProporcaoVideo = 'original' | '16:9' | '9:16' | '1:1' | '4:5'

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
  vinheta: number
  pretoEBranco: boolean
  sepia: boolean
  proporcao: ProporcaoVideo
  rotacao: RotacaoVideo
  espelharHorizontal: boolean
  espelharVertical: boolean
  volume: number
  mudo: boolean
  velocidade: VelocidadeVideo
  fadeInSegundos: number
  fadeOutSegundos: number
}

export interface TrechoVideo {
  id: string
  inicioSegundos: number
  fimSegundos: number
  nomeArquivo: string
  dataCaptura: string
}

export interface SnapshotEdicaoVideo {
  trechos: TrechoVideo[]
  ajustes: AjustesVideo
  modo: ModoExportacaoVideo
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
  parteAtual: number
  totalPartes: number
  velocidadeBytesPorSegundo: number
  erro: string | null
}

export interface RelogioVideoControlador {
  obterTempo: () => number
  assinar: (ouvinte: (tempoSegundos: number) => void) => () => void
  notificar: (tempoSegundos: number) => void
}
