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
  largura: z.number(),
  textoLongo: z.string(),
  velocidadeLetreiro: z.number(),
  mostrar: z.string(),
  intervaloAlternar: z.number(),
  tooltip: z.string(),
  modoPronuncia: z.string(),
  outrosIdiomas: z.string(),
  antecipacaoMs: z.number(),
  esconderPausado: z.boolean(),
  semLetra: z.string(),
  player: z.string(),
  tamanhoFonte: z.number(),
})

export type TokenLetraPainel = z.infer<typeof TokenLetraPainelSchema>
export type TokenLetraPainelGerado = z.infer<typeof TokenLetraPainelGeradoSchema>
export type PreferenciasLetraPainel = z.infer<typeof PreferenciasLetraPainelSchema>
export type ChavePreferenciaLetraPainel = keyof PreferenciasLetraPainel
