import type { FonteDataFila } from '../types'

/** "YYYY-MM-DD HH:mm:ss", sempre no horário local (Brasília para quem usa o sistema). */
export type DataLocal = string

const PADRAO_DATA_HORA =
  /(?<!\d)(20\d{2})[-_.]?(\d{2})[-_.]?(\d{2})[ _T.-]{0,3}(?:at )?(\d{2})[-_.:h]?(\d{2})[-_.:m]?(\d{2})(?!\d{3})/i
const PADRAO_SO_DATA = /(?<!\d)(20\d{2})[-_.]?(\d{2})[-_.]?(\d{2})(?!\d)/
const ANO_MINIMO = 2000
const HORARIO_PADRAO = '12:00:00'

function doisDigitos(valor: number): string {
  return String(valor).padStart(2, '0')
}

export function formatarDataLocal(data: Date): DataLocal {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())} ${doisDigitos(data.getHours())}:${doisDigitos(data.getMinutes())}:${doisDigitos(data.getSeconds())}`
}

export function paraDate(valor: DataLocal): Date {
  const [dia = '', hora = '00:00:00'] = valor.split(' ')
  const [ano, mes, d] = dia.split('-').map(Number)
  const [h, m, s] = hora.split(':').map(Number)
  return new Date(ano ?? 2000, (mes ?? 1) - 1, d ?? 1, h ?? 0, m ?? 0, s ?? 0)
}

function dataValida(ano: number, mes: number, dia: number): boolean {
  const data = new Date(ano, mes - 1, dia)
  return (
    ano >= ANO_MINIMO &&
    ano <= new Date().getFullYear() + 1 &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  )
}

/**
 * Mesma regra do servidor: data no nome do arquivo (PS5, Xbox, Android, WhatsApp, prints) e,
 * sem ela, a data de modificação do arquivo no computador. Fotos com EXIF e vídeos com data
 * gravada ainda são corrigidos pelo servidor, a não ser que a data tenha sido escolhida aqui.
 */
export function detectarDataCaptura(arquivo: File): { data: DataLocal; fonte: FonteDataFila } {
  const nome = arquivo.name.replace(/\.[^.]+$/, '')
  const modificacao = arquivo.lastModified > 0 ? new Date(arquivo.lastModified) : new Date()

  const completo = nome.match(PADRAO_DATA_HORA)
  if (completo) {
    const [, ano, mes, dia, h, m, s] = completo.map(Number) as number[]
    if (
      dataValida(ano ?? 0, mes ?? 0, dia ?? 0) &&
      (h ?? 99) < 24 &&
      (m ?? 99) < 60 &&
      (s ?? 99) < 60
    ) {
      return {
        data: formatarDataLocal(new Date(ano ?? 0, (mes ?? 1) - 1, dia, h, m, s)),
        fonte: 'nome',
      }
    }
  }

  const soData = nome.match(PADRAO_SO_DATA)
  if (soData) {
    const [, ano, mes, dia] = soData.map(Number) as number[]
    if (dataValida(ano ?? 0, mes ?? 0, dia ?? 0)) {
      const diaTexto = `${ano}-${doisDigitos(mes ?? 1)}-${doisDigitos(dia ?? 1)}`
      const mesmoDia = formatarDataLocal(modificacao).startsWith(diaTexto)
      const hora = mesmoDia ? formatarDataLocal(modificacao).slice(11) : HORARIO_PADRAO
      return { data: `${diaTexto} ${hora}`, fonte: 'nome' }
    }
  }

  return { data: formatarDataLocal(modificacao), fonte: 'arquivo' }
}

/** Valor para o <input type="datetime-local">. */
export function paraInputDataHora(valor: DataLocal): string {
  return valor.slice(0, 16).replace(' ', 'T')
}

export function doInputDataHora(valor: string): DataLocal | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(valor)) return null
  const [dia, hora = '00:00'] = valor.split('T')
  return `${dia} ${hora.slice(0, 5)}:00`
}

export function formatarDataExibicao(valor: DataLocal): string {
  const data = paraDate(valor)
  return data.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function minutosDoHorario(horario: string): number {
  const [h, m] = horario.split(':').map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}

/**
 * Espalha os arquivos por igual entre dois horários do mesmo dia, na ordem recebida.
 */
export function distribuirUniforme(
  total: number,
  dia: string,
  inicio: string,
  fim: string
): DataLocal[] {
  const ini = minutosDoHorario(inicio)
  const fimMin = Math.max(ini, minutosDoHorario(fim))
  const passo = total > 1 ? (fimMin - ini) / (total - 1) : 0
  return Array.from({ length: total }, (_, i) => {
    const minutos = Math.round(ini + passo * i)
    return `${dia} ${doisDigitos(Math.floor(minutos / 60))}:${doisDigitos(minutos % 60)}:00`
  })
}

/**
 * Um arquivo a cada N minutos a partir de um horário (pode passar para o dia seguinte).
 */
export function distribuirComIntervalo(
  total: number,
  dia: string,
  inicio: string,
  intervaloMinutos: number
): DataLocal[] {
  const base = paraDate(`${dia} ${inicio}:00`)
  return Array.from({ length: total }, (_, i) =>
    formatarDataLocal(new Date(base.getTime() + i * intervaloMinutos * 60_000))
  )
}

export function deslocar(valor: DataLocal, minutos: number): DataLocal {
  return formatarDataLocal(new Date(paraDate(valor).getTime() + minutos * 60_000))
}
