import type {
  AjustesImagem,
  ChaveAjusteBooleano,
  ChaveAjusteNumerico,
  EstiloAjusteImagem,
} from '../types'

export const AJUSTES_PADRAO_IMAGEM: AjustesImagem = {
  exposicao: 0,
  brilho: 0,
  contraste: 0,
  realces: 0,
  sombras: 0,
  saturacao: 0,
  temperatura: 0,
  tonalidade: 0,
  matiz: 0,
  nitidez: 0,
  suavizarRuido: 0,
  desfoque: 0,
  vinheta: 0,
  desbotar: 0,
  granulacao: 0,
  pretoEBranco: false,
  sepia: false,
  inverterCores: false,
  opacidade: 100,
  molduraEspessura: 0,
  molduraCor: '#FFFFFF',
}

export interface LimiteAjuste {
  minimo: number
  maximo: number
}

const LIMITE_BIPOLAR: LimiteAjuste = { minimo: -100, maximo: 100 }
const LIMITE_POSITIVO: LimiteAjuste = { minimo: 0, maximo: 100 }

export const OPACIDADE_IMAGEM_MINIMA = 5
export const MOLDURA_ESPESSURA_MAXIMA = 20

export const LIMITES_AJUSTE: Record<ChaveAjusteNumerico, LimiteAjuste> = {
  exposicao: LIMITE_BIPOLAR,
  brilho: LIMITE_BIPOLAR,
  contraste: LIMITE_BIPOLAR,
  realces: LIMITE_BIPOLAR,
  sombras: LIMITE_BIPOLAR,
  saturacao: LIMITE_BIPOLAR,
  temperatura: LIMITE_BIPOLAR,
  tonalidade: LIMITE_BIPOLAR,
  matiz: { minimo: -180, maximo: 180 },
  nitidez: LIMITE_POSITIVO,
  suavizarRuido: LIMITE_POSITIVO,
  desfoque: LIMITE_POSITIVO,
  vinheta: LIMITE_POSITIVO,
  desbotar: LIMITE_POSITIVO,
  granulacao: LIMITE_POSITIVO,
  opacidade: { minimo: OPACIDADE_IMAGEM_MINIMA, maximo: 100 },
  molduraEspessura: { minimo: 0, maximo: MOLDURA_ESPESSURA_MAXIMA },
}

const CHAVES_BOOLEANAS: ChaveAjusteBooleano[] = ['pretoEBranco', 'sepia', 'inverterCores']

export const CORES_MOLDURA_IMAGEM: Array<{ hex: string; rotulo: string }> = [
  { hex: '#FFFFFF', rotulo: 'Branco' },
  { hex: '#111111', rotulo: 'Preto' },
  { hex: '#F5E6C8', rotulo: 'Creme' },
  { hex: '#FACC15', rotulo: 'Amarelo' },
  { hex: '#EC4899', rotulo: 'Rosa' },
  { hex: '#38BDF8', rotulo: 'Azul' },
]

const FORMATO_COR_HEX = /^#[0-9A-Fa-f]{6}$/

const NEUTRO_ESTILO: Partial<AjustesImagem> = {
  exposicao: 0,
  brilho: 0,
  contraste: 0,
  realces: 0,
  sombras: 0,
  saturacao: 0,
  temperatura: 0,
  tonalidade: 0,
  matiz: 0,
  nitidez: 0,
  suavizarRuido: 0,
  desfoque: 0,
  vinheta: 0,
  desbotar: 0,
  granulacao: 0,
  pretoEBranco: false,
  sepia: false,
  inverterCores: false,
}

const ESTILOS_BASE: EstiloAjusteImagem[] = [
  { id: 'original', rotulo: 'Original', ajustes: {} },
  {
    id: 'vivido',
    rotulo: 'Vívido',
    ajustes: { brilho: 6, contraste: 18, saturacao: 32, exposicao: 6, nitidez: 25 },
  },
  {
    id: 'retrato',
    rotulo: 'Retrato',
    ajustes: {
      exposicao: 4,
      contraste: -6,
      realces: -18,
      sombras: 22,
      saturacao: 4,
      temperatura: 10,
      nitidez: 8,
    },
  },
  {
    id: 'paisagem',
    rotulo: 'Paisagem',
    ajustes: { contraste: 14, realces: -28, sombras: 18, saturacao: 26, nitidez: 30, vinheta: 10 },
  },
  {
    id: 'comida',
    rotulo: 'Comida',
    ajustes: { brilho: 6, contraste: 10, saturacao: 20, temperatura: 14, nitidez: 18, sombras: 10 },
  },
  {
    id: 'dramatico',
    rotulo: 'Dramático',
    ajustes: {
      contraste: 36,
      realces: -30,
      sombras: -12,
      saturacao: -10,
      nitidez: 25,
      vinheta: 38,
    },
  },
  {
    id: 'cinema',
    rotulo: 'Cinema',
    ajustes: {
      brilho: -6,
      contraste: 24,
      saturacao: -12,
      exposicao: -4,
      matiz: -8,
      nitidez: 20,
      vinheta: 30,
    },
  },
  {
    id: 'quente',
    rotulo: 'Quente',
    ajustes: {
      brilho: 6,
      contraste: 10,
      saturacao: 18,
      exposicao: 5,
      temperatura: 30,
      nitidez: 10,
      vinheta: 12,
    },
  },
  {
    id: 'frio',
    rotulo: 'Frio',
    ajustes: {
      contraste: 12,
      saturacao: 8,
      exposicao: 4,
      temperatura: -30,
      nitidez: 15,
      vinheta: 12,
    },
  },
  {
    id: 'impacto',
    rotulo: 'Impacto',
    ajustes: { brilho: 4, contraste: 38, saturacao: 16, nitidez: 35, vinheta: 20 },
  },
  {
    id: 'vintage',
    rotulo: 'Vintage',
    ajustes: {
      brilho: 5,
      contraste: -8,
      saturacao: -22,
      exposicao: 6,
      matiz: 10,
      vinheta: 35,
      desbotar: 15,
    },
  },
  {
    id: 'noturno',
    rotulo: 'Noturno',
    ajustes: {
      brilho: -10,
      contraste: 26,
      saturacao: 14,
      exposicao: -6,
      matiz: -22,
      nitidez: 20,
      vinheta: 40,
    },
  },
  {
    id: 'pastel',
    rotulo: 'Pastel',
    ajustes: { brilho: 14, contraste: -12, saturacao: -16, exposicao: 12, matiz: 4 },
  },
  {
    id: 'retro',
    rotulo: 'Retrô',
    ajustes: {
      brilho: -2,
      contraste: 18,
      saturacao: 24,
      exposicao: -2,
      matiz: 22,
      nitidez: 12,
      vinheta: 28,
    },
  },
  {
    id: 'filme',
    rotulo: 'Filme',
    ajustes: {
      brilho: 2,
      contraste: 12,
      saturacao: -10,
      vinheta: 22,
      temperatura: 14,
      desbotar: 22,
      granulacao: 28,
    },
  },
  {
    id: 'dourado',
    rotulo: 'Dourado',
    ajustes: {
      brilho: 6,
      contraste: 10,
      saturacao: 14,
      exposicao: 4,
      nitidez: 10,
      vinheta: 15,
      temperatura: 45,
      tonalidade: 6,
    },
  },
  {
    id: 'artico',
    rotulo: 'Ártico',
    ajustes: {
      brilho: 4,
      contraste: 14,
      saturacao: -18,
      exposicao: 6,
      nitidez: 15,
      vinheta: 10,
      temperatura: -45,
      desbotar: 10,
    },
  },
  {
    id: 'neon',
    rotulo: 'Neon',
    ajustes: {
      brilho: -4,
      contraste: 30,
      saturacao: 45,
      nitidez: 20,
      vinheta: 25,
      temperatura: -15,
      tonalidade: 30,
    },
  },
  {
    id: 'por_do_sol',
    rotulo: 'Pôr do sol',
    ajustes: {
      brilho: 4,
      contraste: 10,
      saturacao: 20,
      vinheta: 20,
      temperatura: 55,
      tonalidade: 18,
    },
  },
  {
    id: 'tropical',
    rotulo: 'Tropical',
    ajustes: { brilho: 6, contraste: 12, saturacao: 40, matiz: 6, nitidez: 10, temperatura: 18 },
  },
  {
    id: 'fosco',
    rotulo: 'Fosco',
    ajustes: { brilho: 4, contraste: -14, saturacao: -20, desbotar: 35 },
  },
  {
    id: 'preto_e_branco',
    rotulo: 'P&B',
    ajustes: {
      brilho: 2,
      contraste: 22,
      saturacao: -100,
      nitidez: 15,
      vinheta: 25,
      pretoEBranco: true,
    },
  },
  {
    id: 'noir',
    rotulo: 'Noir',
    ajustes: {
      brilho: -8,
      contraste: 45,
      saturacao: -100,
      nitidez: 20,
      vinheta: 55,
      pretoEBranco: true,
      granulacao: 18,
    },
  },
  {
    id: 'sepia',
    rotulo: 'Sépia',
    ajustes: { brilho: 4, contraste: 12, saturacao: -10, vinheta: 25, sepia: true },
  },
  {
    id: 'negativo',
    rotulo: 'Negativo',
    ajustes: { contraste: 10, inverterCores: true },
  },
]

export const ESTILOS_IMAGEM: EstiloAjusteImagem[] = ESTILOS_BASE.map((estilo) => ({
  ...estilo,
  ajustes: { ...NEUTRO_ESTILO, ...estilo.ajustes },
}))

export const INTENSIDADE_ESTILO_MINIMA = 10
export const INTENSIDADE_ESTILO_MAXIMA = 100
export const PASSO_INTENSIDADE_ESTILO = 5
const LIMIAR_LIGAR_OPCAO_ESTILO = 50

export function ajustesDoEstilo(
  estilo: EstiloAjusteImagem,
  intensidade: number = INTENSIDADE_ESTILO_MAXIMA
): Partial<AjustesImagem> {
  const fator = intensidade / INTENSIDADE_ESTILO_MAXIMA
  const resultado: Record<string, unknown> = {}
  for (const [chave, valor] of Object.entries(estilo.ajustes)) {
    if (typeof valor === 'number') {
      resultado[chave] = Math.round(valor * fator)
      continue
    }
    if (typeof valor === 'boolean') {
      resultado[chave] = valor && intensidade >= LIMIAR_LIGAR_OPCAO_ESTILO
      continue
    }
    resultado[chave] = valor
  }
  return resultado as Partial<AjustesImagem>
}

function bateComEstilo(ajustes: AjustesImagem, alvo: Partial<AjustesImagem>): boolean {
  return Object.entries(alvo).every(
    ([chave, valor]) => ajustes[chave as keyof AjustesImagem] === valor
  )
}

export function estiloAtivoAtual(
  ajustes: AjustesImagem
): { id: string; intensidade: number } | null {
  for (
    let intensidade = INTENSIDADE_ESTILO_MAXIMA;
    intensidade >= INTENSIDADE_ESTILO_MINIMA;
    intensidade -= PASSO_INTENSIDADE_ESTILO
  ) {
    for (const estilo of ESTILOS_IMAGEM) {
      if (estilo.id === 'original' && intensidade < INTENSIDADE_ESTILO_MAXIMA) continue
      if (bateComEstilo(ajustes, ajustesDoEstilo(estilo, intensidade))) {
        return { id: estilo.id, intensidade }
      }
    }
  }
  return null
}

function limitarNumero(valor: unknown, { minimo, maximo }: LimiteAjuste, padrao: number): number {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return padrao
  return Math.max(minimo, Math.min(maximo, Math.round(valor)))
}

export function normalizarAjustesImagem(parcial?: Partial<AjustesImagem> | null): AjustesImagem {
  const resultado: AjustesImagem = { ...AJUSTES_PADRAO_IMAGEM }
  if (!parcial || typeof parcial !== 'object') return resultado
  for (const chave of Object.keys(LIMITES_AJUSTE) as ChaveAjusteNumerico[]) {
    resultado[chave] = limitarNumero(parcial[chave], LIMITES_AJUSTE[chave], resultado[chave])
  }
  for (const chave of CHAVES_BOOLEANAS) {
    resultado[chave] = parcial[chave] === true
  }
  resultado.molduraCor =
    typeof parcial.molduraCor === 'string' && FORMATO_COR_HEX.test(parcial.molduraCor)
      ? parcial.molduraCor.toUpperCase()
      : AJUSTES_PADRAO_IMAGEM.molduraCor
  return resultado
}

export function ajustesIguais(primeiro: AjustesImagem, segundo: AjustesImagem): boolean {
  return (Object.keys(AJUSTES_PADRAO_IMAGEM) as Array<keyof AjustesImagem>).every(
    (chave) => primeiro[chave] === segundo[chave]
  )
}

export function temAjustesAtivos(ajustes: AjustesImagem): boolean {
  return !ajustesIguais(ajustes, AJUSTES_PADRAO_IMAGEM)
}

export function contarAjustesAtivos(ajustes: AjustesImagem): number {
  return (Object.keys(AJUSTES_PADRAO_IMAGEM) as Array<keyof AjustesImagem>).filter((chave) => {
    if (chave === 'molduraCor') return false
    return ajustes[chave] !== AJUSTES_PADRAO_IMAGEM[chave]
  }).length
}
