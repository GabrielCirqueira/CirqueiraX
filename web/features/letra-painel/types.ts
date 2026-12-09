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
  pronunciaIngles: z.enum([
    'desligada',
    'lugar',
    'embaixo',
    'traducao',
    'traducaoEmbaixo',
    'alternar',
  ]),
  tipoPronuncia: z.enum(['simples', 'clara', 'falaNatural']),
  outrosIdiomas: z.enum(['letra', 'esconder', 'pronunciar']),
  intervaloAlternar: z.number(),
  proximaLinha: z.boolean(),
  pintarLinha: z.boolean(),
  mostrarCapa: z.boolean(),
  mostrarIcone: z.boolean(),
  mostrarEqualizador: z.boolean(),
  progressoLinha: z.boolean(),
  progressoMusica: z.boolean(),
  fundo: z.boolean(),
  mostrarNome: z.boolean(),
  mostrarTempo: z.boolean(),
  controlesNaBarra: z.boolean(),
  negrito: z.boolean(),
  mostrarIdioma: z.boolean(),
  contagemIntro: z.boolean(),
  corDestaque: z.enum(['verde', 'azul', 'roxo', 'rosa', 'amarelo', 'branco']),
  alinhamento: z.enum(['esquerda', 'centro', 'direita']),
  animacao: z.enum(['suave', 'deslizar', 'nenhuma']),
  textoLongo: z.enum(['reticencias', 'letreiro', 'duasLinhas']),
  velocidadeLetreiro: z.number(),
  larguraBarra: z.enum(['compacta', 'normal', 'larga']),
  larguraPx: z.number(),
  tamanhoFonte: z.number(),
  tamanhoProxima: z.number(),
  antecipacaoMs: z.number(),
  esconderPausado: z.boolean(),
  semLetra: z.enum(['titulo', 'nada']),
  player: z.string(),
  tooltip: z.enum(['pronunciaETraducao', 'nada']),
  botaoPausa: z.boolean(),
  posicaoControles: z.enum(['esquerda', 'direita']),
  posicaoPausa: z.enum(['esquerda', 'direita']),
  posicaoCapa: z.enum(['esquerda', 'direita']),
  posicaoIcone: z.enum(['esquerda', 'direita']),
  posicaoEqualizador: z.enum(['esquerda', 'direita']),
  posicaoTempo: z.enum(['esquerda', 'direita']),
  acaoCtrlClique: z.enum(['pausar', 'proxima', 'anterior', 'nada']),
  acaoCliqueMeio: z.enum(['pausar', 'proxima', 'anterior', 'nada']),
  arredondamento: z.enum(['quadrado', 'suave', 'pilula']),
  itensDaFila: z.number(),
  capasNaFila: z.boolean(),
  traducaoAbaixo: z.boolean(),
  tamanhoEmbaixo: z.number(),
  corEmbaixo: z.enum(['destaque', 'branco', 'cinza', 'verde', 'azul', 'roxo', 'rosa', 'amarelo']),
})

export type TokenLetraPainel = z.infer<typeof TokenLetraPainelSchema>
export type TokenLetraPainelGerado = z.infer<typeof TokenLetraPainelGeradoSchema>
export type PreferenciasLetraPainel = z.infer<typeof PreferenciasLetraPainelSchema>
export type ChavePreferenciaLetraPainel = keyof PreferenciasLetraPainel
