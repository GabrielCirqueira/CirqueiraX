const SEGUNDOS_POR_MINUTO = 60
const MINUTOS_POR_HORA = 60

export function formatarDuracaoLonga(segundos: number): string {
  if (!Number.isFinite(segundos) || segundos <= 0) return '0:00'
  const total = Math.round(segundos)
  const horas = Math.floor(total / (SEGUNDOS_POR_MINUTO * MINUTOS_POR_HORA))
  const minutos = Math.floor(
    (total % (SEGUNDOS_POR_MINUTO * MINUTOS_POR_HORA)) / SEGUNDOS_POR_MINUTO
  )
  const resto = total % SEGUNDOS_POR_MINUTO
  const mm = horas > 0 ? String(minutos).padStart(2, '0') : String(minutos)
  const ss = String(resto).padStart(2, '0')
  return horas > 0 ? `${horas}:${mm}:${ss}` : `${mm}:${ss}`
}

export function interpretarTempo(valor: string): number | null {
  const texto = valor.trim().replace(',', '.')
  if (texto === '') return null
  const partes = texto.split(':')
  if (partes.length > 3 || partes.some((parte) => parte === '' || Number.isNaN(Number(parte)))) {
    return null
  }
  const numeros = partes.map(Number)
  if (numeros.some((numero) => numero < 0)) return null
  return numeros.reduce((acumulado, numero) => acumulado * SEGUNDOS_POR_MINUTO + numero, 0)
}

export function formatarRestante(expiraEmSegundos: number): string {
  const restante = expiraEmSegundos - Math.floor(Date.now() / 1000)
  if (restante <= 0) return 'expirando'
  const minutos = Math.floor(restante / SEGUNDOS_POR_MINUTO)
  if (minutos < MINUTOS_POR_HORA) return `${Math.max(1, minutos)} min`
  return `${Math.floor(minutos / MINUTOS_POR_HORA)} h`
}
