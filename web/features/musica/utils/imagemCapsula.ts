import type { CapsulaMensal } from '../types'
import {
  formatarTempoCapsula,
  montarMetricaItem,
  montarResumoMetricas,
} from './apoioModelosCapsula'
import { gerarChaveArtista, gerarChaveFaixa } from './chavesImagemMusica'
import {
  type Prancheta,
  aplicarGranulado,
  canvasParaBlob,
  carregarImagemCapsula,
  desenharRodape,
  pintarFundo,
} from './desenhoCapsula'
import { DESENHOS_MODELOS } from './modelosImagemCapsula'
import {
  type FormatoArquivoImagemCapsula,
  type OpcoesImagemCapsula,
  TITULO_PADRAO_IMAGEM_CAPSULA,
  buscarFormatoImagemCapsula,
  buscarInfoFormatoArquivoCapsula,
  buscarTemaImagemCapsula,
  familiaTipografiaCapsula,
} from './temasImagemCapsula'

export const QUANTIDADE_CAPAS_IMAGEM_CAPSULA = 10
export const QUANTIDADE_FOTOS_IMAGEM_CAPSULA = 10

export interface ImagensCapsula {
  musicas: (string | null)[]
  artistas: (string | null)[]
}

export interface ImagemCapsulaGerada {
  blob: Blob
  url: string
}

function lerComoDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolver, rejeitar) => {
    const leitor = new FileReader()
    leitor.onload = () => resolver(String(leitor.result))
    leitor.onerror = () => rejeitar(new Error('Falha ao ler a imagem'))
    leitor.readAsDataURL(blob)
  })
}

export async function gerarImagemCapsula(
  capsula: CapsulaMensal,
  imagens: ImagensCapsula,
  opcoes: OpcoesImagemCapsula
): Promise<ImagemCapsulaGerada> {
  await document.fonts.ready
  const formato = buscarFormatoImagemCapsula(opcoes.formato)
  const canvas = document.createElement('canvas')
  canvas.width = formato.largura * opcoes.qualidade
  canvas.height = formato.altura * opcoes.qualidade
  const contexto = canvas.getContext('2d')
  if (!contexto) throw new Error('Canvas indisponível')
  contexto.scale(opcoes.qualidade, opcoes.qualidade)

  const [capasMusicas, fotosArtistas] = await Promise.all([
    Promise.all(imagens.musicas.map(carregarImagemCapsula)),
    Promise.all(imagens.artistas.map(carregarImagemCapsula)),
  ])
  const prancheta: Prancheta = {
    contexto,
    largura: formato.largura,
    altura: formato.altura,
    tema: buscarTemaImagemCapsula(opcoes.tema, opcoes.cores),
    estilo: {
      cantos: opcoes.cantos,
      familia: familiaTipografiaCapsula(opcoes.tipografia),
      titulo: opcoes.titulo.trim().toUpperCase() || TITULO_PADRAO_IMAGEM_CAPSULA,
      subtitulo: opcoes.subtitulo.trim(),
      assinatura: opcoes.assinatura,
      fundo: opcoes.fundo,
      brilho: opcoes.brilho,
      granulado: opcoes.granulado,
      conteudo: opcoes.conteudo,
      mostrarStreams: opcoes.mostrarStreams,
      mostrarMinutos: opcoes.mostrarMinutos,
      mostrarFaixasDistintas: opcoes.mostrarFaixasDistintas,
      mostrarCapas: opcoes.mostrarCapas,
      mostrarPosicoes: opcoes.mostrarPosicoes,
      mostrarPeriodo: opcoes.mostrarPeriodo,
      mostrarFonteRodape: opcoes.mostrarFonteRodape,
      limiteItens: opcoes.limiteItens,
      formatoTempo: opcoes.formatoTempo,
    },
  }
  const capaFundo =
    opcoes.conteudo === 'artistas'
      ? (fotosArtistas[0] ?? capasMusicas[0] ?? null)
      : (capasMusicas[0] ?? null)
  pintarFundo(prancheta, capaFundo)
  DESENHOS_MODELOS[opcoes.modelo](prancheta, {
    capsula,
    fonte: opcoes.fonte,
    capasMusicas,
    fotosArtistas,
  })
  aplicarGranulado(prancheta)
  desenharRodape(prancheta, opcoes.fonte)

  const blob = await canvasParaBlob(canvas, 'png')
  return { blob, url: await lerComoDataUrl(blob) }
}

export async function converterImagemParaFormato(
  origem: ImagemCapsulaGerada,
  formatoArquivo: FormatoArquivoImagemCapsula
): Promise<ImagemCapsulaGerada> {
  if (formatoArquivo === 'png') return origem
  const imagem = await new Promise<HTMLImageElement>((resolver, rejeitar) => {
    const elemento = new Image()
    elemento.onload = () => resolver(elemento)
    elemento.onerror = () => rejeitar(new Error('Falha ao converter a imagem'))
    elemento.src = origem.url
  })
  const canvas = document.createElement('canvas')
  canvas.width = imagem.naturalWidth
  canvas.height = imagem.naturalHeight
  const contexto = canvas.getContext('2d')
  if (!contexto) throw new Error('Canvas indisponível')
  if (formatoArquivo === 'jpeg') {
    contexto.fillStyle = '#0D0D0D'
    contexto.fillRect(0, 0, canvas.width, canvas.height)
  }
  contexto.drawImage(imagem, 0, 0)
  const blob = await canvasParaBlob(canvas, formatoArquivo, formatoArquivo === 'jpeg' ? 0.93 : 0.9)
  return { blob, url: await lerComoDataUrl(blob) }
}

export async function compartilharImagem(
  blob: Blob,
  nomeArquivo: string,
  formatoArquivo: FormatoArquivoImagemCapsula = 'png',
  texto?: string
): Promise<boolean> {
  const { mime } = buscarInfoFormatoArquivoCapsula(formatoArquivo)
  const arquivo = new File([blob], nomeArquivo, { type: mime })
  if (!navigator.canShare?.({ files: [arquivo] })) {
    return false
  }
  await navigator.share({
    files: [arquivo],
    title: 'Minha Cápsula Sonora',
    text: texto,
  })
  return true
}

export function podeCompartilharArquivoNativo(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function'
}

export async function copiarImagemParaAreaTransferencia(blob: Blob): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard?.write ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false
  }
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
  return true
}

export function montarTextoResumoCapsula(
  capsula: CapsulaMensal,
  opcoes: OpcoesImagemCapsula
): string {
  const estilo = {
    cantos: opcoes.cantos,
    familia: familiaTipografiaCapsula(opcoes.tipografia),
    titulo: opcoes.titulo.trim() || TITULO_PADRAO_IMAGEM_CAPSULA,
    subtitulo: opcoes.subtitulo.trim(),
    assinatura: opcoes.assinatura,
    fundo: opcoes.fundo,
    brilho: opcoes.brilho,
    granulado: opcoes.granulado,
    conteudo: opcoes.conteudo,
    mostrarStreams: opcoes.mostrarStreams,
    mostrarMinutos: opcoes.mostrarMinutos,
    mostrarFaixasDistintas: opcoes.mostrarFaixasDistintas,
    mostrarCapas: opcoes.mostrarCapas,
    mostrarPosicoes: opcoes.mostrarPosicoes,
    mostrarPeriodo: opcoes.mostrarPeriodo,
    mostrarFonteRodape: opcoes.mostrarFonteRodape,
    limiteItens: opcoes.limiteItens,
    formatoTempo: opcoes.formatoTempo,
  }
  const cabecalho = opcoes.mostrarPeriodo ? `${estilo.titulo} — ${capsula.rotulo}` : estilo.titulo
  const linhas: string[] = [cabecalho]
  if (estilo.subtitulo) linhas.push(estilo.subtitulo)

  const resumo = montarResumoMetricas(estilo, {
    minutos: capsula.totalMinutos,
    streams: capsula.totalStreams,
    faixasDistintas: capsula.faixasDistintas,
  })
  if (resumo) linhas.push(resumo)

  if (opcoes.conteudo !== 'musicas' && capsula.topArtistas.length > 0) {
    const limite =
      opcoes.conteudo === 'artistas' ? opcoes.limiteItens : Math.min(3, opcoes.limiteItens)
    linhas.push('')
    linhas.push('Top Artistas:')
    capsula.topArtistas.slice(0, limite).forEach((artista, indice) => {
      const prefixo = opcoes.mostrarPosicoes ? `${indice + 1}. ` : '• '
      const metrica = montarMetricaItem(estilo, {
        streams: artista.totalStreams,
        minutos: artista.totalMinutos,
      })
      linhas.push(`${prefixo}${artista.nomeArtista}${metrica ? ` (${metrica})` : ''}`)
    })
  }

  if (opcoes.conteudo !== 'artistas' && capsula.topMusicas.length > 0) {
    const limite = opcoes.limiteItens
    linhas.push('')
    linhas.push('Top Músicas:')
    capsula.topMusicas.slice(0, limite).forEach((musica, indice) => {
      const prefixo = opcoes.mostrarPosicoes ? `${indice + 1}. ` : '• '
      const metrica = montarMetricaItem(estilo, {
        streams: musica.totalStreams,
        minutos: musica.totalMinutos,
      })
      linhas.push(
        `${prefixo}${musica.nomeFaixa} — ${musica.artistaPrincipal}${metrica ? ` (${metrica})` : ''}`
      )
    })
  }

  if (opcoes.assinatura) {
    linhas.push('')
    linhas.push('Gerado no CirqueiraX')
  }

  return linhas.join('\n')
}

export function abrirCompartilhamentoWhatsapp(texto: string) {
  const url = `https://wa.me/?text=${encodeURIComponent(texto)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

export function formatarTempoResumoCapsula(minutos: number, opcoes: OpcoesImagemCapsula): string {
  return formatarTempoCapsula(minutos, opcoes.formatoTempo)
}

export function baixarImagem(url: string, nomeArquivo: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = nomeArquivo
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function chavesImagensFaltantesCapsula(capsula: CapsulaMensal | undefined): string[] {
  if (!capsula) return []
  const musicas = capsula.topMusicas
    .slice(0, QUANTIDADE_CAPAS_IMAGEM_CAPSULA)
    .filter((musica) => !musica.imagemUrl)
    .map((musica) => gerarChaveFaixa(musica.codigoFaixa, musica.artistaPrincipal, musica.nomeFaixa))
  const artistas = capsula.topArtistas
    .slice(0, QUANTIDADE_FOTOS_IMAGEM_CAPSULA)
    .filter((artista) => !artista.imagemUrl)
    .map((artista) => gerarChaveArtista(artista.codigoArtista, artista.nomeArtista))
  return [...musicas, ...artistas]
}

export function montarImagensCapsula(
  capsula: CapsulaMensal,
  mapa: Record<string, { imagemUrl?: string | null }> | undefined
): ImagensCapsula {
  return {
    musicas: capsula.topMusicas
      .slice(0, QUANTIDADE_CAPAS_IMAGEM_CAPSULA)
      .map(
        (musica) =>
          musica.imagemUrl ||
          mapa?.[gerarChaveFaixa(musica.codigoFaixa, musica.artistaPrincipal, musica.nomeFaixa)]
            ?.imagemUrl ||
          null
      ),
    artistas: capsula.topArtistas
      .slice(0, QUANTIDADE_FOTOS_IMAGEM_CAPSULA)
      .map(
        (artista) =>
          artista.imagemUrl ||
          mapa?.[gerarChaveArtista(artista.codigoArtista, artista.nomeArtista)]?.imagemUrl ||
          null
      ),
  }
}
