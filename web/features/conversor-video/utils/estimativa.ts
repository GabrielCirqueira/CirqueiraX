import type { MetadataOrigem, OpcoesConversaoEscolhidas } from '../types'

const BITRATE_VIDEO_MINIMO_KBPS = 80
const APROVEITAMENTO = 0.95
const BYTES_POR_MB = 1024 * 1024
const BITS_POR_BYTE = 8
const LIMIAR_TOTAL_BAIXO_KBPS = 700
const LIMIAR_TOTAL_MINIMO_KBPS = 300
const AUDIO_PADRAO_KBPS = 128
const AUDIO_BAIXO_KBPS = 96
const AUDIO_MINIMO_KBPS = 64

export function duracaoDoTrecho(origem: MetadataOrigem, opcoes: OpcoesConversaoEscolhidas): number {
  const inicio = opcoes.inicioSegundos ?? 0
  const fim = Math.min(opcoes.fimSegundos ?? origem.duracaoSegundos, origem.duracaoSegundos)
  return Math.max(0, fim - inicio)
}

function audioAlvoKbps(totalKbps: number, temAudio: boolean): number {
  if (!temAudio) return 0
  if (totalKbps < LIMIAR_TOTAL_MINIMO_KBPS) return AUDIO_MINIMO_KBPS
  if (totalKbps < LIMIAR_TOTAL_BAIXO_KBPS) return AUDIO_BAIXO_KBPS
  return AUDIO_PADRAO_KBPS
}

export function tamanhoAlvoMinimoMb(
  origem: MetadataOrigem,
  opcoes: OpcoesConversaoEscolhidas
): number {
  const duracao = duracaoDoTrecho(origem, opcoes)
  const temAudio = origem.codecAudio !== null && !opcoes.removerAudio
  const audio = audioAlvoKbps(0, temAudio)
  const minimoKbps = BITRATE_VIDEO_MINIMO_KBPS + (audio > 0 ? AUDIO_MINIMO_KBPS : 0)
  return Math.max(
    1,
    Math.ceil((minimoKbps * 1000 * duracao) / (BITS_POR_BYTE * BYTES_POR_MB * APROVEITAMENTO))
  )
}

export function bitrateVideoAlvoKbps(
  origem: MetadataOrigem,
  opcoes: OpcoesConversaoEscolhidas
): number | null {
  if (opcoes.tamanhoAlvoMb === null) return null
  const duracao = duracaoDoTrecho(origem, opcoes)
  if (duracao <= 0) return null
  const totalKbps =
    (opcoes.tamanhoAlvoMb * BYTES_POR_MB * BITS_POR_BYTE * APROVEITAMENTO) / duracao / 1000
  const temAudio = origem.codecAudio !== null && !opcoes.removerAudio
  return Math.floor(totalKbps - audioAlvoKbps(totalKbps, temAudio))
}

export function tamanhoAlvoViavel(
  origem: MetadataOrigem,
  opcoes: OpcoesConversaoEscolhidas
): boolean {
  const bitrate = bitrateVideoAlvoKbps(origem, opcoes)
  return bitrate === null || bitrate >= BITRATE_VIDEO_MINIMO_KBPS
}

export function qualidadeDoTamanhoAlvo(bitrateKbps: number, altura: number): string {
  const referencia = altura >= 1080 ? 4000 : altura >= 720 ? 2000 : 1000
  const razao = bitrateKbps / referencia
  if (razao >= 0.8) return 'Qualidade excelente'
  if (razao >= 0.45) return 'Boa qualidade'
  if (razao >= 0.2) return 'Qualidade reduzida'
  return 'Qualidade baixa: considere reduzir a resolução'
}
