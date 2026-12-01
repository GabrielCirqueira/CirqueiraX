import type { ResumoMesCapsula, TurnoCapsula } from '../types'

export const LIMITE_DIA_JANELA_CAPSULA = 10

export function estaNaJanelaCapsulaPronta(referencia: Date = new Date()): boolean {
  return referencia.getDate() <= LIMITE_DIA_JANELA_CAPSULA
}

export function obterMesAnteriorReferencia(referencia: Date = new Date()): {
  ano: number
  mes: number
} {
  const anoAtual = referencia.getFullYear()
  const mesAtual = referencia.getMonth() + 1

  if (mesAtual === 1) {
    return { ano: anoAtual - 1, mes: 12 }
  }

  return { ano: anoAtual, mes: mesAtual - 1 }
}

export function encontrarCapsulaMesAnterior(
  mesesDisponiveis: ResumoMesCapsula[] | undefined,
  referencia: Date = new Date()
): ResumoMesCapsula | null {
  if (!mesesDisponiveis || mesesDisponiveis.length === 0) {
    return null
  }

  const alvo = obterMesAnteriorReferencia(referencia)

  return mesesDisponiveis.find((item) => item.ano === alvo.ano && item.mes === alvo.mes) ?? null
}

export function escolherMesPadraoCapsula(
  mesesDisponiveis: ResumoMesCapsula[] | undefined,
  referencia: Date = new Date()
): ResumoMesCapsula | null {
  if (!mesesDisponiveis || mesesDisponiveis.length === 0) {
    return null
  }

  if (estaNaJanelaCapsulaPronta(referencia)) {
    const anterior = encontrarCapsulaMesAnterior(mesesDisponiveis, referencia)
    if (anterior) {
      return anterior
    }
  }

  return mesesDisponiveis[0] ?? null
}

export function descreverPerfilTurno(turnos: TurnoCapsula[]): {
  titulo: string
  subtitulo: string
  chave: string
} | null {
  if (turnos.length === 0) {
    return null
  }

  const dominante = [...turnos].sort((a, b) => b.minutos - a.minutos)[0]
  if (!dominante || dominante.minutos <= 0) {
    return null
  }

  if (dominante.chave === 'madrugada') {
    return {
      chave: dominante.chave,
      titulo: 'Som da Madrugada',
      subtitulo: `${dominante.percentual.toLocaleString('pt-BR')}% do seu tempo foi entre 0h e 5h`,
    }
  }

  if (dominante.chave === 'manha') {
    return {
      chave: dominante.chave,
      titulo: 'Ritmo da Manhã',
      subtitulo: `${dominante.percentual.toLocaleString('pt-BR')}% do seu tempo foi entre 6h e 11h`,
    }
  }

  if (dominante.chave === 'tarde') {
    return {
      chave: dominante.chave,
      titulo: 'Energia da Tarde',
      subtitulo: `${dominante.percentual.toLocaleString('pt-BR')}% do seu tempo foi entre 12h e 17h`,
    }
  }

  return {
    chave: dominante.chave,
    titulo: 'Coruja da Noite',
    subtitulo: `${dominante.percentual.toLocaleString('pt-BR')}% do seu tempo foi entre 18h e 23h`,
  }
}
