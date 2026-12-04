import type {
  AjustesImagem,
  Anotacao,
  EstadoCenaProjeto,
  ImagemEditor,
  MapaRecursosImagem,
} from '../types'
import { temAjustesAtivos } from './ajustesImagem'

const VERSAO_ESTADO_CENA = 1

export function montarEstadoCena(
  imagem: ImagemEditor,
  anotacoes: Anotacao[],
  titulo: string,
  ajustes: AjustesImagem
): EstadoCenaProjeto {
  return {
    versao: VERSAO_ESTADO_CENA,
    nome: titulo.trim() || imagem.nome,
    largura: imagem.largura,
    altura: imagem.altura,
    tela: imagem.tela ? { ...imagem.tela } : null,
    anotacoes,
    ...(temAjustesAtivos(ajustes) ? { ajustes } : {}),
  }
}

export function coletarCamadasNovasParaEnvio(
  anotacoes: Anotacao[],
  recursosImagem: MapaRecursosImagem,
  camadasJaNoServidor: ReadonlySet<string>
): Record<string, Blob> {
  const envio: Record<string, Blob> = {}
  for (const anotacao of anotacoes) {
    if (anotacao.tipo !== 'imagem') continue
    if (camadasJaNoServidor.has(anotacao.imagemId)) continue
    if (envio[anotacao.imagemId]) continue
    const recurso = recursosImagem.get(anotacao.imagemId)
    if (recurso) envio[anotacao.imagemId] = recurso.blob
  }
  return envio
}

export function formatarDataProjeto(iso: string): string {
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return ''
  const agora = new Date()
  const mesmoDia =
    data.getFullYear() === agora.getFullYear() &&
    data.getMonth() === agora.getMonth() &&
    data.getDate() === agora.getDate()

  const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  if (mesmoDia) return `Hoje às ${hora}`
  const diaMes = data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  return `${diaMes} às ${hora}`
}

export function gerarTituloPadraoProjeto(imagem: ImagemEditor): string {
  return imagem.nome.replace(/\.[a-z0-9]+$/i, '').trim() || 'Projeto sem título'
}
