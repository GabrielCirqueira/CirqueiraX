import type { MediaItem } from '@/features/downloads-video/types'
import { detectarDataCaptura } from '@/features/upload-manual/utils/dataCaptura'
import type { TrechoVideo } from '../types'

const DURACAO_MINIMA_TRECHO = 0.2
const MAXIMO_TRECHOS = 30

export function gerarIdTrecho(): string {
  return `trecho_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

export function formatarTempoCurto(segundos: number): string {
  const seguro = Number.isFinite(segundos) && segundos > 0 ? segundos : 0
  const horas = Math.floor(seguro / 3600)
  const minutos = Math.floor((seguro % 3600) / 60)
  const resto = Math.floor(seguro % 60)
  if (horas > 0) {
    return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:${String(resto).padStart(2, '0')}`
  }
  return `${String(minutos).padStart(2, '0')}:${String(resto).padStart(2, '0')}`
}

export function formatarTempoPreciso(segundos: number): string {
  const seguro = Number.isFinite(segundos) && segundos > 0 ? segundos : 0
  const horas = Math.floor(seguro / 3600)
  const minutos = Math.floor((seguro % 3600) / 60)
  const resto = Math.floor(seguro % 60)
  const decimos = Math.floor((seguro - Math.floor(seguro)) * 10)
  const base = `${String(minutos).padStart(2, '0')}:${String(resto).padStart(2, '0')}.${decimos}`
  return horas > 0 ? `${String(horas).padStart(2, '0')}:${base}` : base
}

export function interpretarTempoDigitado(valor: string): number | null {
  const limpo = valor.trim().replace(',', '.')
  if (!limpo) return null

  const partes = limpo.split(':')
  if (partes.length === 1) {
    const numero = Number(partes[0])
    return Number.isFinite(numero) && numero >= 0 ? numero : null
  }
  if (partes.length === 2) {
    const minutos = Number(partes[0])
    const segundos = Number(partes[1])
    if (!Number.isFinite(minutos) || !Number.isFinite(segundos) || minutos < 0 || segundos < 0) {
      return null
    }
    return minutos * 60 + segundos
  }
  if (partes.length === 3) {
    const horas = Number(partes[0])
    const minutos = Number(partes[1])
    const segundos = Number(partes[2])
    if (
      !Number.isFinite(horas) ||
      !Number.isFinite(minutos) ||
      !Number.isFinite(segundos) ||
      horas < 0 ||
      minutos < 0 ||
      segundos < 0
    ) {
      return null
    }
    return horas * 3600 + minutos * 60 + segundos
  }
  return null
}

export function formatarTamanhoArquivo(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const unidades = ['B', 'KB', 'MB', 'GB']
  let valor = bytes
  let indice = 0
  while (valor >= 1024 && indice < unidades.length - 1) {
    valor /= 1024
    indice += 1
  }
  return `${valor.toFixed(indice >= 2 ? 1 : 0)} ${unidades[indice]}`
}

export function formatarVelocidadeUpload(bytesPorSegundo: number): string {
  if (!Number.isFinite(bytesPorSegundo) || bytesPorSegundo <= 0) return ''
  return `${formatarTamanhoArquivo(bytesPorSegundo)}/s`
}

export function formatarTempoRestanteUpload(
  bytesRestantes: number,
  bytesPorSegundo: number
): string {
  if (bytesRestantes <= 0 || !Number.isFinite(bytesPorSegundo) || bytesPorSegundo <= 0) return ''
  const segundos = Math.ceil(bytesRestantes / bytesPorSegundo)
  if (segundos < 60) return `~${segundos}s restantes`
  const minutos = Math.floor(segundos / 60)
  const resto = segundos % 60
  if (minutos < 60) return `~${minutos}min ${String(resto).padStart(2, '0')}s restantes`
  const horas = Math.floor(minutos / 60)
  const minResto = minutos % 60
  return `~${horas}h ${minResto}min restantes`
}

export function arredondarDecimo(segundos: number): number {
  return Math.round(segundos * 10) / 10
}

export function criarTrechoInicial(duracaoSegundos: number): TrechoVideo {
  const fim = Math.max(DURACAO_MINIMA_TRECHO, arredondarDecimo(duracaoSegundos))
  return {
    id: gerarIdTrecho(),
    inicioSegundos: 0,
    fimSegundos: fim,
    nomeArquivo: '',
    dataCaptura: '',
  }
}

export function calcularDuracaoTotalTrechos(trechos: TrechoVideo[], velocidade: number): number {
  const soma = trechos.reduce(
    (acumulado, trecho) => acumulado + Math.max(0, trecho.fimSegundos - trecho.inicioSegundos),
    0
  )
  return soma / Math.max(0.5, velocidade)
}

export function dividirTrechoNoCursor(
  trechos: TrechoVideo[],
  tempoAtual: number
): { trechos: TrechoVideo[]; novoSelecionadoId: string | null } {
  if (trechos.length >= MAXIMO_TRECHOS) {
    return { trechos, novoSelecionadoId: null }
  }

  const ponto = arredondarDecimo(tempoAtual)
  const indice = trechos.findIndex(
    (trecho) =>
      ponto > trecho.inicioSegundos + DURACAO_MINIMA_TRECHO &&
      ponto < trecho.fimSegundos - DURACAO_MINIMA_TRECHO
  )
  if (indice === -1) {
    return { trechos, novoSelecionadoId: null }
  }

  const alvo = trechos[indice]
  if (!alvo) {
    return { trechos, novoSelecionadoId: null }
  }
  const primeiro: TrechoVideo = {
    ...alvo,
    fimSegundos: ponto,
  }
  const segundo: TrechoVideo = {
    id: gerarIdTrecho(),
    inicioSegundos: ponto,
    fimSegundos: alvo.fimSegundos,
    nomeArquivo: '',
    dataCaptura: '',
  }

  const atualizados = [...trechos]
  atualizados.splice(indice, 1, primeiro, segundo)
  return { trechos: atualizados, novoSelecionadoId: segundo.id }
}

export function adicionarNovoTrecho(
  trechos: TrechoVideo[],
  duracaoTotal: number,
  tempoCursor: number
): { trechos: TrechoVideo[]; novoId: string | null } {
  if (trechos.length >= MAXIMO_TRECHOS || duracaoTotal <= DURACAO_MINIMA_TRECHO) {
    return { trechos, novoId: null }
  }

  const tamanhoPadrao = Math.min(Math.max(3, duracaoTotal * 0.15), duracaoTotal)
  const inicio = Math.max(
    0,
    Math.min(arredondarDecimo(tempoCursor), arredondarDecimo(duracaoTotal - DURACAO_MINIMA_TRECHO))
  )
  const fim = Math.min(arredondarDecimo(duracaoTotal), arredondarDecimo(inicio + tamanhoPadrao))
  const inicioFinal =
    fim - inicio < DURACAO_MINIMA_TRECHO ? Math.max(0, fim - tamanhoPadrao) : inicio

  const novo: TrechoVideo = {
    id: gerarIdTrecho(),
    inicioSegundos: arredondarDecimo(inicioFinal),
    fimSegundos: arredondarDecimo(fim),
    nomeArquivo: '',
    dataCaptura: '',
  }

  const ordenados = [...trechos, novo].sort((a, b) => a.inicioSegundos - b.inicioSegundos)
  return { trechos: ordenados, novoId: novo.id }
}

export function ajustarLimiteTrecho(
  trechos: TrechoVideo[],
  trechoId: string,
  campo: 'inicioSegundos' | 'fimSegundos',
  valorSegundos: number,
  duracaoTotal: number
): TrechoVideo[] {
  const limitado = Math.max(0, Math.min(duracaoTotal, arredondarDecimo(valorSegundos)))
  return trechos.map((trecho) => {
    if (trecho.id !== trechoId) return trecho
    if (campo === 'inicioSegundos') {
      const inicio = Math.min(limitado, Math.max(0, trecho.fimSegundos - DURACAO_MINIMA_TRECHO))
      return { ...trecho, inicioSegundos: arredondarDecimo(inicio) }
    }
    const fim = Math.max(
      limitado,
      Math.min(duracaoTotal, trecho.inicioSegundos + DURACAO_MINIMA_TRECHO)
    )
    return { ...trecho, fimSegundos: arredondarDecimo(fim) }
  })
}

export function proximoTempoValidoNosTrechos(
  trechos: TrechoVideo[],
  tempoAtual: number
): { dentro: boolean; proximoTempo: number | null } {
  const ordenados = [...trechos].sort((a, b) => a.inicioSegundos - b.inicioSegundos)
  for (const trecho of ordenados) {
    if (tempoAtual >= trecho.inicioSegundos - 0.05 && tempoAtual < trecho.fimSegundos - 0.05) {
      return { dentro: true, proximoTempo: null }
    }
    if (trecho.inicioSegundos > tempoAtual) {
      return { dentro: false, proximoTempo: trecho.inicioSegundos }
    }
  }
  return { dentro: false, proximoTempo: null }
}

export function formatarDataLocalParaInput(data: Date): string {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  const hora = String(data.getHours()).padStart(2, '0')
  const minuto = String(data.getMinutes()).padStart(2, '0')
  return `${ano}-${mes}-${dia}T${hora}:${minuto}`
}

export function sugerirDataDeArquivo(arquivo: File): string {
  const detectada = detectarDataCaptura(arquivo)
  return detectada.data.replace(' ', 'T').slice(0, 16)
}

export function sugerirDataDeMidia(midia: MediaItem): string {
  const metadata = midia.metadata as Record<string, unknown> | undefined
  const dataStr = typeof metadata?.data === 'string' ? metadata.data : ''
  const horarioStr = typeof metadata?.horario === 'string' ? metadata.horario : ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(dataStr)) {
    const hora = /^\d{2}:\d{2}/.test(horarioStr) ? horarioStr.slice(0, 5) : '12:00'
    return `${dataStr}T${hora}`
  }
  if (midia.criadoEm) {
    const parsed = new Date(midia.criadoEm)
    if (!Number.isNaN(parsed.getTime())) {
      return formatarDataLocalParaInput(parsed)
    }
  }
  return formatarDataLocalParaInput(new Date())
}

export function converterInputDataParaBackend(valorInput: string): string | null {
  const limpo = valorInput.trim()
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(limpo)) {
    return null
  }
  return `${limpo.replace('T', ' ')}:00`
}

export function sugerirNomeBaseVideo(nomeOriginal: string): string {
  const semExtensao = nomeOriginal.replace(/\.[^/.]+$/, '').trim()
  return semExtensao ? `${semExtensao}_editado` : 'video_editado'
}

export function validarArquivoVideoLocal(arquivo: File): string | null {
  const extensoes = ['mp4', 'mov', 'webm', 'mkv', 'avi', '3gp', 'm4v']
  const extensao = arquivo.name.split('.').pop()?.toLowerCase() ?? ''
  const ehVideo = arquivo.type.startsWith('video/') || extensoes.includes(extensao)
  if (!ehVideo) {
    return 'Envie um vídeo nos formatos MP4, MOV, WebM, MKV, AVI ou 3GP.'
  }
  if (arquivo.size <= 0) {
    return 'O arquivo selecionado está vazio.'
  }
  const limiteBytes = 10 * 1024 * 1024 * 1024
  if (arquivo.size > limiteBytes) {
    return 'O vídeo passa do limite de 10 GB.'
  }
  return null
}

export function dividirTrechosEmPartes(
  trechos: TrechoVideo[],
  segundosPorParte: number
): { trechos: TrechoVideo[]; totalPartes: number; excedeuLimite: boolean } {
  const partes: TrechoVideo[] = []
  const passo = Math.max(DURACAO_MINIMA_TRECHO, segundosPorParte)

  for (const trecho of trechos) {
    let inicio = trecho.inicioSegundos
    while (trecho.fimSegundos - inicio > DURACAO_MINIMA_TRECHO / 2) {
      const fim = Math.min(trecho.fimSegundos, arredondarDecimo(inicio + passo))
      const restante = trecho.fimSegundos - fim
      const fimFinal = restante > 0 && restante < DURACAO_MINIMA_TRECHO ? trecho.fimSegundos : fim
      partes.push({
        id: gerarIdTrecho(),
        inicioSegundos: arredondarDecimo(inicio),
        fimSegundos: arredondarDecimo(fimFinal),
        nomeArquivo: '',
        dataCaptura: '',
      })
      inicio = fimFinal
    }
  }

  if (partes.length > MAXIMO_TRECHOS) {
    return { trechos, totalPartes: partes.length, excedeuLimite: true }
  }
  return { trechos: partes, totalPartes: partes.length, excedeuLimite: false }
}
