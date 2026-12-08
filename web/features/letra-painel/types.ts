import { z } from 'zod'

export const TokenLetraPainelSchema = z.object({
  uuid: z.string(),
  nomeAparelho: z.string(),
  criadoEm: z.string(),
  ultimoUsoEm: z.string().nullable(),
})

export const TokenLetraPainelGeradoSchema = z.object({
  uuid: z.string(),
  nomeAparelho: z.string(),
  token: z.string(),
})

export const PreferenciasLetraPainelSchema = z.object({
  pronunciaIngles: z.enum(['desligada', 'lugar', 'embaixo']),
  tipoPronuncia: z.enum(['simples', 'clara', 'falaNatural']),
  proximaLinha: z.boolean(),
  pintarLinha: z.boolean(),
  iconeEsquerda: z.enum(['player', 'equalizador', 'nenhum']),
  larguraBarra: z.enum(['compacta', 'normal', 'larga']),
  mostrarIdioma: z.boolean(),
  contagemIntro: z.boolean(),
  antecipacaoMs: z.number(),
  esconderPausado: z.boolean(),
  semLetra: z.string(),
  player: z.string(),
  tooltip: z.string(),
})

export type TokenLetraPainel = z.infer<typeof TokenLetraPainelSchema>
export type TokenLetraPainelGerado = z.infer<typeof TokenLetraPainelGeradoSchema>
export type PreferenciasLetraPainel = z.infer<typeof PreferenciasLetraPainelSchema>
export type ChavePreferenciaLetraPainel = keyof PreferenciasLetraPainel
