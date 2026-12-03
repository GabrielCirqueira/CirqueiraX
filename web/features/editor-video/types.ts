import type { MediaItem } from '@/features/downloads-video/types'

export type ModoExportacaoVideo = 'unir' | 'separar'

export type DestinoExportacaoVideo = 'apenas_baixar' | 'salvar_biblioteca'

export type AbaFerramentaVideo =
  | 'estilos'
  | 'cor'
  | 'efeitos'
  | 'cortes'
  | 'quadro'
  | 'audio'
  | 'texto'

export type AlinhamentoTextoVideo = 'esquerda' | 'centro' | 'direita'

export type EnquadramentoVideo = 'preencher' | 'desfocado' | 'barras'

export type CarimboDataVideo = 'nenhum' | 'data' | 'data_hora'

export type PosicaoCarimboVideo = 'inf_dir' | 'inf_esq' | 'sup_dir' | 'sup_esq'

export type ProporcaoVideo = 'original' | '16:9' | '9:16' | '1:1' | '4:5'

export type PosicaoTextoVideo = 'topo' | 'centro' | 'rodape'

export type ResolucaoSaidaVideo = 'original' | '1080p' | '720p' | '480p'

export type QualidadeSaidaVideo = 'alta' | 'equilibrada' | 'leve'

export type StatusSessaoEditorVideo =
  | 'recebendo'
  | 'pronto'
  | 'na_fila'
  | 'renderizando'
  | 'concluido'
  | 'erro'

export type RotacaoVideo = 0 | 90 | 180 | 270

export type VelocidadeVideo = 0.25 | 0.5 | 0.75 | 1 | 1.25 | 1.5 | 2 | 3 | 4

export interface AjustesVideo {
  brilho: number
  contraste: number
  saturacao: number
  exposicao: number
  matiz: number
  nitidez: number
  desfoque: number
  vinheta: number
  temperatura: number
  tonalidade: number
  desbotar: number
  granulacao: number
  linhasTv: number
  estabilizar: boolean
  pretoEBranco: boolean
  sepia: boolean
  proporcao: ProporcaoVideo
  enquadramento: EnquadramentoVideo
  posicaoCorteX: number
  posicaoCorteY: number
  rotacao: RotacaoVideo
  zoom: number
  espelharHorizontal: boolean
  espelharVertical: boolean
  volume: number
  mudo: boolean
  velocidade: VelocidadeVideo
  fadeInSegundos: number
  fadeOutSegundos: number
  normalizarVolume: boolean
  reduzirRuido: boolean
  realcarVoz: boolean
  textoSobreposicao: string
  posicaoTexto: PosicaoTextoVideo
  tamanhoTexto: number
  corTexto: string
  fundoTexto: boolean
  contornoTexto: boolean
  carimboData: CarimboDataVideo
  posicaoCarimbo: PosicaoCarimboVideo
  inverterCores: boolean
  molduraEspessura: number
  molduraCor: string
  opacidadeTexto: number
  alinhamentoTexto: AlinhamentoTextoVideo
  graves: number
  agudos: number
  resolucaoSaida: ResolucaoSaidaVideo
  qualidadeSaida: QualidadeSaidaVideo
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

export interface ArquivoSaidaProjetoVideo {
  indice: number
  nomeArquivo: string
  tamanhoBytes: number
  duracaoSegundos: number
  mediaItemUuid: string | null
}

export interface ConfiguracaoProjetoVideo {
  modo?: ModoExportacaoVideo
  destino?: DestinoExportacaoVideo
  nomeBase?: string
  categoriaId?: string | null
  dataCaptura?: string | null
  intervaloMinutosClipes?: number
  trechos?: Array<{
    inicioSegundos: number
    fimSegundos: number
    nomeArquivo?: string | null
    dataCaptura?: string | null
  }>
  ajustes?: Partial<AjustesVideo>
}

export interface ProjetoEditorVideoResumo {
  uuid: string
  titulo: string
  modo: ModoExportacaoVideo
  destino: DestinoExportacaoVideo
  mediaItemOrigemUuid: string | null
  temMiniatura: boolean
  duracaoOriginalSegundos: number
  duracaoFinalSegundos: number
  largura: number
  altura: number
  temAudio: boolean
  tamanhoOrigemBytes: number
  totalTrechos: number
  arquivosSaida: ArquivoSaidaProjetoVideo[]
  criadoEm: string
  atualizadoEm: string
}

export interface ProjetoEditorVideoDetalhe extends ProjetoEditorVideoResumo {
  configuracao: ConfiguracaoProjetoVideo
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
  projetoUuid: string | null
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
  arquivosGerados: ArquivoSaidaProjetoVideo[]
  erro: string | null
  origemHdr: boolean
  previaCor: EstadoPreviaCorVideo
}

export interface EstadoPreviaCorVideo {
  status: 'gerando' | 'pronta' | 'erro' | null
  progresso: number
}

export interface OrigemVideoEditor {
  tipo: 'arquivo' | 'midia' | 'projeto'
  nome: string
  tamanhoBytes: number
  tipoMime: string
  urlPreview: string
  arquivoLocal: File | null
  mediaItemOrigem: MediaItem | null
  projetoUuid: string | null
  dataSugeridaIso: string
}

export interface DadosExportacaoVideo {
  modo: ModoExportacaoVideo
  destino: DestinoExportacaoVideo
  nomeBase: string
  categoriaId: string | null
  dataCaptura: string
  intervaloMinutosClipes: number
  resolucaoSaida: ResolucaoSaidaVideo
  qualidadeSaida: QualidadeSaidaVideo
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
