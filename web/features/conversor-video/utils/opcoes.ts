import type {
  AcaoConversao,
  CodecSaida,
  FormatoSaida,
  OpcoesConversaoEscolhidas,
  PerfilQualidade,
  ResolucaoSaida,
} from '../types'

export const LIMITE_ARQUIVO_BYTES = 3 * 1024 * 1024 * 1024
export const LIMITE_ARQUIVO_ROTULO = '3 GB'
export const LIMITE_GIF_SEGUNDOS = 120
export const TAMANHO_ALVO_MAXIMO_MB = 3072
export const EXTENSOES_VIDEO_ACEITAS = [
  'mp4',
  'mov',
  'webm',
  'mkv',
  'avi',
  '3gp',
  'm4v',
  'mpeg',
  'mpg',
  'wmv',
  'flv',
  'ts',
  'mts',
  'm2ts',
]
export const ACEITE_SELETOR = [
  'video/*',
  ...EXTENSOES_VIDEO_ACEITAS.map((extensao) => `.${extensao}`),
].join(',')

export interface OpcaoAcao {
  valor: AcaoConversao
  rotulo: string
  descricao: string
}

export interface OpcaoPerfil {
  valor: PerfilQualidade
  rotulo: string
  descricao: string
}

export interface OpcaoFormato {
  valor: FormatoSaida
  rotulo: string
}

export interface PredefinicaoTamanho {
  rotulo: string
  descricao: string
  megabytes: number
}

export const ACOES: OpcaoAcao[] = [
  { valor: 'comprimir', rotulo: 'Comprimir', descricao: 'Reduz o tamanho em MB do vídeo' },
  { valor: 'converter', rotulo: 'Converter', descricao: 'Troca o formato (MP4, MKV, WebM...)' },
  { valor: 'extrair_audio', rotulo: 'Extrair áudio', descricao: 'Salva só o som (MP3, M4A...)' },
  { valor: 'gerar_gif', rotulo: 'Virar GIF', descricao: 'Cria um GIF de um trecho curto' },
]

export const PERFIS: OpcaoPerfil[] = [
  {
    valor: 'sem_perdas',
    rotulo: 'Sem perder qualidade',
    descricao: 'Qualidade visualmente idêntica. Reduz pouco ou nada em vídeos já comprimidos.',
  },
  {
    valor: 'alta',
    rotulo: 'Alta qualidade',
    descricao: 'Quase imperceptível a diferença, com redução moderada.',
  },
  {
    valor: 'equilibrada',
    rotulo: 'Equilibrada',
    descricao: 'O melhor custo-benefício: boa imagem e arquivo bem menor.',
  },
  {
    valor: 'maxima',
    rotulo: 'Máxima compressão',
    descricao: 'Arquivo o menor possível, com perda visível de detalhes.',
  },
]

export const FORMATOS_VIDEO: OpcaoFormato[] = [
  { valor: 'mp4', rotulo: 'MP4 (mais compatível)' },
  { valor: 'mkv', rotulo: 'MKV' },
  { valor: 'webm', rotulo: 'WebM' },
  { valor: 'mov', rotulo: 'MOV' },
]

export const FORMATOS_AUDIO: OpcaoFormato[] = [
  { valor: 'mp3', rotulo: 'MP3' },
  { valor: 'm4a', rotulo: 'M4A (AAC)' },
  { valor: 'opus', rotulo: 'Opus' },
  { valor: 'wav', rotulo: 'WAV (sem perdas)' },
  { valor: 'flac', rotulo: 'FLAC (sem perdas)' },
]

export const RESOLUCOES: Array<{ valor: ResolucaoSaida; rotulo: string }> = [
  { valor: 'original', rotulo: 'Original' },
  { valor: '1080p', rotulo: '1080p' },
  { valor: '720p', rotulo: '720p' },
  { valor: '480p', rotulo: '480p' },
  { valor: '360p', rotulo: '360p' },
]

export const CODECS: Array<{ valor: CodecSaida; rotulo: string; descricao: string }> = [
  { valor: 'h264', rotulo: 'H.264 (compatível)', descricao: 'Funciona em qualquer aparelho' },
  { valor: 'h265', rotulo: 'H.265 (menor)', descricao: 'Arquivo ~30% menor, mais lento' },
]

export const PREDEFINICOES_TAMANHO: PredefinicaoTamanho[] = [
  { rotulo: 'WhatsApp', descricao: 'até 16 MB', megabytes: 16 },
  { rotulo: 'E-mail', descricao: 'até 25 MB', megabytes: 25 },
  { rotulo: 'Discord', descricao: 'até 10 MB', megabytes: 10 },
  { rotulo: 'Telegram', descricao: 'até 50 MB', megabytes: 50 },
  { rotulo: '100 MB', descricao: 'tamanho médio', megabytes: 100 },
]

export const OPCOES_PADRAO: OpcoesConversaoEscolhidas = {
  acao: 'comprimir',
  formato: 'mp4',
  codec: 'h264',
  perfil: 'equilibrada',
  resolucao: 'original',
  tamanhoAlvoMb: null,
  removerAudio: false,
  inicioSegundos: null,
  fimSegundos: null,
}

export function formatoPadraoDaAcao(acao: AcaoConversao): FormatoSaida {
  if (acao === 'extrair_audio') return 'mp3'
  if (acao === 'gerar_gif') return 'gif'
  return 'mp4'
}

export function formatosDaAcao(acao: AcaoConversao): OpcaoFormato[] {
  if (acao === 'extrair_audio') return FORMATOS_AUDIO
  if (acao === 'gerar_gif') return []
  return FORMATOS_VIDEO
}
