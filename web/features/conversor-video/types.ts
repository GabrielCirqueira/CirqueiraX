export type AcaoConversao = 'comprimir' | 'converter' | 'extrair_audio' | 'gerar_gif'
export type FormatoSaida =
  | 'mp4'
  | 'mkv'
  | 'webm'
  | 'mov'
  | 'mp3'
  | 'm4a'
  | 'opus'
  | 'wav'
  | 'flac'
  | 'gif'
export type CodecSaida = 'h264' | 'h265' | 'copiar'
export type PerfilQualidade = 'sem_perdas' | 'alta' | 'equilibrada' | 'maxima'
export type ResolucaoSaida = 'original' | '1080p' | '720p' | '480p' | '360p'
export type StatusTarefa = 'recebendo' | 'pronta' | 'na_fila' | 'processando' | 'concluida' | 'erro'

export interface MetadataOrigem {
  duracaoSegundos: number
  largura: number
  altura: number
  codecVideo: string
  codecAudio: string | null
  quadrosPorSegundo: number
  transferenciaCor: string
  bitrateKbps: number
}

export interface EspecificacaoConversao {
  acao: AcaoConversao
  formato: FormatoSaida
  codec: CodecSaida
  perfil: PerfilQualidade
  resolucao: ResolucaoSaida
  tamanhoAlvoMb: number | null
  removerAudio: boolean
  inicioSegundos: number | null
  fimSegundos: number | null
}

export interface TarefaConversao {
  id: string
  nome: string
  status: StatusTarefa
  tamanhoBytes: number
  tamanhoParteBytes: number
  totalPartes: number
  partesRecebidas: number[]
  origem: MetadataOrigem | null
  especificacao: EspecificacaoConversao | null
  progresso: number
  etapa: string | null
  erro: string | null
  observacao: string | null
  nomeSaida: string | null
  tamanhoSaidaBytes: number | null
  criadaEm: number
  expiraEm: number
}

export interface ArquivoEmEnvio {
  chaveLocal: string
  nome: string
  tamanhoBytes: number
  bytesEnviados: number
  inicioEm: number
  erro: string | null
  tarefaId: string | null
}

export interface OpcoesConversaoEscolhidas {
  acao: AcaoConversao
  formato: FormatoSaida
  codec: CodecSaida
  perfil: PerfilQualidade
  resolucao: ResolucaoSaida
  tamanhoAlvoMb: number | null
  removerAudio: boolean
  inicioSegundos: number | null
  fimSegundos: number | null
}
