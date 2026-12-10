import type { AjustesImagem } from '@/features/editor-imagem/types'
import {
  AJUSTES_PADRAO_IMAGEM,
  normalizarAjustesImagem,
} from '@/features/editor-imagem/utils/ajustesImagem'
import type { AjustesVideo } from '@/features/editor-video/types'
import { normalizarAjustesVideo } from '@/features/editor-video/utils/filtrosVideo'

const CHAVES_COMUNS = [
  'exposicao',
  'brilho',
  'contraste',
  'saturacao',
  'temperatura',
  'tonalidade',
  'matiz',
  'nitidez',
  'desfoque',
  'vinheta',
  'desbotar',
  'granulacao',
  'pretoEBranco',
  'sepia',
  'inverterCores',
  'molduraEspessura',
  'molduraCor',
] as const satisfies ReadonlyArray<keyof AjustesImagem & keyof AjustesVideo>

export function ajustesVideoDeImagem(parcial: Partial<AjustesImagem>): Partial<AjustesVideo> {
  const resultado: Record<string, unknown> = {}
  for (const chave of CHAVES_COMUNS) {
    if (parcial[chave] !== undefined) resultado[chave] = parcial[chave]
  }
  return resultado as Partial<AjustesVideo>
}

export function aplicarParcialNoVideo(
  atuais: AjustesVideo,
  parcial: Partial<AjustesImagem>
): AjustesVideo {
  return normalizarAjustesVideo({ ...atuais, ...ajustesVideoDeImagem(parcial) })
}

export function ajustesImagemDeVideo(ajustes: AjustesVideo): AjustesImagem {
  const comuns: Record<string, unknown> = {}
  for (const chave of CHAVES_COMUNS) comuns[chave] = ajustes[chave]
  return normalizarAjustesImagem({ ...AJUSTES_PADRAO_IMAGEM, ...comuns })
}

export function contarAjustesComunsAtivos(ajustes: AjustesVideo): number {
  return CHAVES_COMUNS.filter((chave) => {
    const padrao = AJUSTES_PADRAO_IMAGEM[chave]
    return ajustes[chave] !== padrao && !(chave === 'molduraCor')
  }).length
}
