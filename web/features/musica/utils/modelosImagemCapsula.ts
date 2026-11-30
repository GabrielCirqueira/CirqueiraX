import {
  ALTURA_GRANDE,
  ALTURA_MEDIA,
  desenharCodigoBarras,
  formatarTempoCapsula,
  larguraUtil,
  limiteInferior,
  montarListaPrincipalCapsula,
  montarMetricaItem,
  montarResumoMetricas,
  numero,
  plural,
  rotuloPosicao,
  valorPrincipalMetrica,
} from './apoioModelosCapsula'
import {
  type DadosDesenhoCapsula,
  FONTE_MONO,
  MARGEM_IMAGEM,
  type Prancheta,
  desenharCabecalho,
  desenharCapa,
  escrever,
  linhaTracejada,
  quantidadeQueCabe,
  retanguloArredondado,
} from './desenhoCapsula'
import { DESENHOS_MODELOS_EXTRAS } from './modelosExtrasImagemCapsula'
import type { IdModeloImagemCapsula } from './temasImagemCapsula'

const MAXIMO_GRADE = 9
const MAXIMO_GRADE_COMPACTA = 10
const TOPO_RECIBO = 100
const ALTURA_CODIGO_RECIBO = 150

type DesenharModelo = (prancheta: Prancheta, dados: DadosDesenhoCapsula) => void

function textoTopoComPeriodo(prancheta: Prancheta, rotulo: string): string {
  const { titulo, mostrarPeriodo } = prancheta.estilo
  return mostrarPeriodo ? `${titulo} · ${rotulo.toUpperCase()}` : titulo
}

function desenharClassico(prancheta: Prancheta, dados: DadosDesenhoCapsula) {
  const { tema, altura, estilo } = prancheta
  const { capsula } = dados
  const grande = altura >= ALTURA_GRANDE
  let y = desenharCabecalho(prancheta, capsula.rotulo, grande ? 150 : 120)

  const principal = valorPrincipalMetrica(
    estilo,
    capsula.totalMinutos,
    capsula.totalStreams,
    capsula.faixasDistintas
  )
  if (principal) {
    y += grande ? 150 : 115
    const textoPrincipal = estilo.mostrarMinutos
      ? formatarTempoCapsula(capsula.totalMinutos, estilo.formatoTempo)
      : estilo.mostrarStreams
        ? plural(capsula.totalStreams, 'stream', 'streams')
        : plural(capsula.faixasDistintas, 'faixa', 'faixas')
    escrever(prancheta, textoPrincipal, MARGEM_IMAGEM, y, {
      tamanho: grande ? 112 : 90,
      peso: 800,
      cor: tema.destaque,
      larguraMaxima: larguraUtil(prancheta),
    })
    const resumoSecundario = montarResumoMetricas(
      {
        ...estilo,
        mostrarMinutos: false,
        mostrarStreams: estilo.mostrarMinutos ? estilo.mostrarStreams : false,
        mostrarFaixasDistintas:
          estilo.mostrarMinutos || estilo.mostrarStreams ? estilo.mostrarFaixasDistintas : false,
      },
      {
        streams: capsula.totalStreams,
        faixasDistintas: capsula.faixasDistintas,
      }
    )
    if (resumoSecundario) {
      y += 56
      escrever(prancheta, resumoSecundario, MARGEM_IMAGEM, y, {
        tamanho: 32,
        cor: tema.textoSecundario,
        larguraMaxima: larguraUtil(prancheta),
      })
    }
  }

  const artista = capsula.topArtistas[0]
  if (estilo.conteudo === 'ambos' && artista && altura >= ALTURA_MEDIA) {
    const foto = grande ? 210 : 165
    y += 56
    if (estilo.mostrarCapas) {
      desenharCapa(prancheta, dados.fotosArtistas[0] ?? null, MARGEM_IMAGEM, y, foto)
    }
    const xTexto = estilo.mostrarCapas ? MARGEM_IMAGEM + foto + 40 : MARGEM_IMAGEM
    const larguraTexto = prancheta.largura - xTexto - MARGEM_IMAGEM
    const alturaBloco = estilo.mostrarCapas ? foto : 140
    escrever(prancheta, 'ARTISTA DO MÊS', xTexto, y + alturaBloco * 0.28, {
      tamanho: 28,
      peso: 700,
      cor: tema.destaqueDois,
    })
    escrever(prancheta, artista.nomeArtista, xTexto, y + alturaBloco * 0.62, {
      tamanho: grande ? 58 : 48,
      peso: 800,
      cor: tema.texto,
      larguraMaxima: larguraTexto,
    })
    const detalheArtista = montarMetricaItem(estilo, {
      streams: artista.totalStreams,
      minutos: artista.totalMinutos,
    })
    if (detalheArtista) {
      escrever(prancheta, detalheArtista, xTexto, y + alturaBloco * 0.88, {
        tamanho: 30,
        cor: tema.textoSecundario,
        larguraMaxima: larguraTexto,
      })
    }
    y += alturaBloco
  }

  const lista = montarListaPrincipalCapsula(estilo, dados)
  y += grande ? 96 : 72
  const espacoRestante = limiteInferior(prancheta) - y - 30
  const maxDesejado = Math.min(estilo.limiteItens, lista.itens.length)
  const alturaItemBase = estilo.mostrarCapas
    ? grande
      ? maxDesejado > 6
        ? 112
        : 162
      : maxDesejado > 5
        ? 98
        : 126
    : grande
      ? 92
      : 78
  const quantidade = quantidadeQueCabe(espacoRestante, alturaItemBase, maxDesejado)
  if (quantidade <= 0) return

  escrever(
    prancheta,
    `TOP ${quantidade} ${estilo.conteudo === 'artistas' ? 'ARTISTAS' : 'MÚSICAS'}`,
    MARGEM_IMAGEM,
    y,
    {
      tamanho: 28,
      peso: 700,
      cor: tema.destaqueTres,
    }
  )
  y += 38

  const capa = estilo.mostrarCapas ? Math.max(64, alturaItemBase - 24) : 0
  const compacto = alturaItemBase <= 115

  lista.itens.slice(0, quantidade).forEach((item, indice) => {
    const topo = y + indice * alturaItemBase
    const meioY = topo + (estilo.mostrarCapas ? capa / 2 : alturaItemBase * 0.48)
    let cursorX = MARGEM_IMAGEM
    if (estilo.mostrarPosicoes) {
      escrever(prancheta, rotuloPosicao(estilo, indice), cursorX, meioY + 14, {
        tamanho: compacto ? 34 : 42,
        peso: 800,
        cor: tema.apagado,
      })
      cursorX += compacto ? 52 : 60
    }
    if (estilo.mostrarCapas) {
      desenharCapa(prancheta, item.imagem, cursorX, topo, capa, item.circular ? capa / 2 : 12)
      cursorX += capa + 28
    }
    const larguraTexto = prancheta.largura - cursorX - MARGEM_IMAGEM
    const metrica = montarMetricaItem(estilo, { streams: item.streams, minutos: item.minutos })
    const mostrarSub = estilo.conteudo !== 'artistas' && Boolean(item.subtitulo)
    const temTerceiraLinha = mostrarSub && Boolean(metrica)

    if (temTerceiraLinha && !compacto) {
      escrever(prancheta, item.titulo, cursorX, topo + (capa || alturaItemBase) * 0.36, {
        tamanho: grande ? 38 : 32,
        peso: 700,
        cor: tema.texto,
        larguraMaxima: larguraTexto,
      })
      escrever(prancheta, item.subtitulo, cursorX, topo + (capa || alturaItemBase) * 0.66, {
        tamanho: grande ? 28 : 24,
        cor: tema.textoSecundario,
        larguraMaxima: larguraTexto,
      })
      escrever(prancheta, metrica, cursorX, topo + (capa || alturaItemBase) * 0.94, {
        tamanho: grande ? 24 : 22,
        peso: 600,
        cor: tema.destaque,
        larguraMaxima: larguraTexto,
      })
      return
    }

    const linhaSecundaria = mostrarSub
      ? metrica
        ? `${item.subtitulo} · ${metrica}`
        : item.subtitulo
      : metrica
    const baseAltura = estilo.mostrarCapas ? capa : alturaItemBase * 0.85
    escrever(
      prancheta,
      item.titulo,
      cursorX,
      topo + (linhaSecundaria ? baseAltura * 0.44 : baseAltura * 0.64),
      {
        tamanho: compacto ? 32 : grande ? 38 : 34,
        peso: 700,
        cor: tema.texto,
        larguraMaxima: larguraTexto,
      }
    )
    if (linhaSecundaria) {
      escrever(prancheta, linhaSecundaria, cursorX, topo + baseAltura * 0.82, {
        tamanho: compacto ? 24 : 28,
        cor: mostrarSub ? tema.textoSecundario : tema.destaque,
        peso: mostrarSub ? 500 : 600,
        larguraMaxima: larguraTexto,
      })
    }
  })
}

function desenharPoster(prancheta: Prancheta, dados: DadosDesenhoCapsula) {
  const { tema, altura, largura, estilo } = prancheta
  const { capsula } = dados
  const lista = montarListaPrincipalCapsula(estilo, dados)
  const destaque = lista.itens[0]
  escrever(prancheta, textoTopoComPeriodo(prancheta, capsula.rotulo), MARGEM_IMAGEM, 130, {
    tamanho: 30,
    peso: 700,
    cor: tema.destaque,
    larguraMaxima: larguraUtil(prancheta),
  })
  let topoConteudo = 180
  if (estilo.subtitulo) {
    escrever(prancheta, estilo.subtitulo, MARGEM_IMAGEM, 168, {
      tamanho: 24,
      peso: 600,
      cor: tema.textoSecundario,
      larguraMaxima: larguraUtil(prancheta),
    })
    topoConteudo = 200
  }

  let y = topoConteudo
  if (estilo.mostrarCapas) {
    const espacoCapa = altura >= ALTURA_GRANDE ? 0.46 : altura >= ALTURA_MEDIA ? 0.4 : 0.34
    const tamanhoCapa = Math.min(larguraUtil(prancheta), Math.round(altura * espacoCapa))
    const xCapa = (largura - tamanhoCapa) / 2
    desenharCapa(
      prancheta,
      destaque?.imagem ?? null,
      xCapa,
      y,
      tamanhoCapa,
      destaque?.circular ? tamanhoCapa / 2 : 20
    )
    y += tamanhoCapa + 80
  } else {
    y += 100
  }

  if (!destaque) return
  escrever(
    prancheta,
    estilo.conteudo === 'artistas' ? 'ARTISTA DO MÊS' : 'A MÚSICA DO MÊS',
    largura / 2,
    y,
    {
      tamanho: 28,
      peso: 700,
      cor: tema.destaqueDois,
      alinhamento: 'center',
    }
  )
  y += 82
  escrever(prancheta, destaque.titulo, largura / 2, y, {
    tamanho: altura >= ALTURA_MEDIA ? 72 : 58,
    peso: 800,
    cor: tema.texto,
    alinhamento: 'center',
    larguraMaxima: larguraUtil(prancheta),
  })
  const metricaDestaque = montarMetricaItem(estilo, {
    streams: destaque.streams,
    minutos: destaque.minutos,
  })
  const subtituloDestaque =
    estilo.conteudo === 'artistas'
      ? metricaDestaque
      : [destaque.subtitulo, metricaDestaque].filter(Boolean).join(' · ')
  if (subtituloDestaque) {
    y += 56
    escrever(prancheta, subtituloDestaque, largura / 2, y, {
      tamanho: 34,
      cor: tema.textoSecundario,
      alinhamento: 'center',
      larguraMaxima: larguraUtil(prancheta),
    })
  }
  y += 90

  const alturaLinha = 56
  const resumoRodape = montarResumoMetricas(estilo, {
    minutos: capsula.totalMinutos,
    streams: capsula.totalStreams,
    faixasDistintas: capsula.faixasDistintas,
  })
  const reservaRodape = resumoRodape ? 84 : 20
  const restantes = quantidadeQueCabe(
    limiteInferior(prancheta) - y - reservaRodape,
    alturaLinha,
    Math.min(Math.max(0, estilo.limiteItens - 1), lista.itens.length - 1)
  )
  if (restantes > 0) {
    linhaTracejada(prancheta, MARGEM_IMAGEM, y - 40, larguraUtil(prancheta))
    lista.itens.slice(1, 1 + restantes).forEach((outro, indice) => {
      const linha = y + indice * alturaLinha
      let xItem = MARGEM_IMAGEM
      if (estilo.mostrarPosicoes) {
        escrever(prancheta, String(indice + 2), xItem, linha, {
          tamanho: 34,
          peso: 800,
          cor: tema.destaque,
        })
        xItem += 58
      }
      const metricaOutro = montarMetricaItem(
        estilo,
        {
          streams: outro.streams,
          minutos: outro.minutos,
        },
        true
      )
      const textoOutro =
        estilo.conteudo === 'artistas'
          ? [outro.titulo, metricaOutro].filter(Boolean).join(' · ')
          : [outro.titulo, outro.subtitulo].filter(Boolean).join(' — ')
      escrever(prancheta, textoOutro, xItem, linha, {
        tamanho: 30,
        peso: 600,
        cor: tema.texto,
        larguraMaxima: prancheta.largura - xItem - MARGEM_IMAGEM,
      })
    })
    y += restantes * alturaLinha + 30
  }
  if (resumoRodape) {
    escrever(prancheta, resumoRodape, largura / 2, Math.min(y + 20, limiteInferior(prancheta)), {
      tamanho: 32,
      peso: 700,
      cor: tema.destaque,
      alinhamento: 'center',
      larguraMaxima: larguraUtil(prancheta),
    })
  }
}

function desenharGrade(prancheta: Prancheta, dados: DadosDesenhoCapsula) {
  const { tema, altura, estilo } = prancheta
  const { capsula } = dados
  const lista = montarListaPrincipalCapsula(estilo, dados)
  let y = desenharCabecalho(prancheta, capsula.rotulo, 120)
  const resumo = montarResumoMetricas(estilo, {
    minutos: capsula.totalMinutos,
    streams: capsula.totalStreams,
    faixasDistintas: capsula.faixasDistintas,
  })
  if (resumo) {
    y += 56
    escrever(prancheta, resumo, MARGEM_IMAGEM, y, {
      tamanho: 34,
      peso: 700,
      cor: tema.destaque,
      larguraMaxima: larguraUtil(prancheta),
    })
  }
  y += 48
  const compacto = altura < ALTURA_MEDIA
  const colunas = compacto ? 5 : 3
  const tamanhoLegenda = compacto ? 22 : 26
  const espaco = 20
  const celula = (larguraUtil(prancheta) - espaco * (colunas - 1)) / colunas
  const alturaLegenda = compacto ? 34 : 46
  const disponivel = limiteInferior(prancheta) - y
  const total = Math.min(
    compacto ? MAXIMO_GRADE_COMPACTA : MAXIMO_GRADE,
    estilo.limiteItens,
    lista.itens.length
  )
  const linhas = [3, 2, 1].find((quantidade) => {
    const itens = Math.min(total, quantidade * colunas)
    return quantidade * (celula + espaco) + Math.ceil(itens / 2) * alturaLegenda + 20 <= disponivel
  })
  const itens = Math.min(total, (linhas ?? 1) * colunas)
  lista.itens.slice(0, itens).forEach((item, indice) => {
    const x = MARGEM_IMAGEM + (indice % colunas) * (celula + espaco)
    const topo = y + Math.floor(indice / colunas) * (celula + espaco)
    if (estilo.mostrarCapas) {
      desenharCapa(prancheta, item.imagem, x, topo, celula, item.circular ? celula / 2 : 14)
    } else {
      retanguloArredondado(prancheta, x, topo, celula, celula, 16, tema.cartao)
      escrever(prancheta, item.titulo, x + celula / 2, topo + celula * 0.54, {
        tamanho: compacto ? 22 : 28,
        peso: 800,
        cor: tema.texto,
        alinhamento: 'center',
        larguraMaxima: celula - 28,
      })
      const detalhe =
        estilo.conteudo === 'artistas'
          ? montarMetricaItem(estilo, { streams: item.streams, minutos: item.minutos }, true)
          : item.subtitulo
      if (detalhe) {
        escrever(prancheta, detalhe, x + celula / 2, topo + celula * 0.72, {
          tamanho: compacto ? 18 : 22,
          cor: tema.textoSecundario,
          alinhamento: 'center',
          larguraMaxima: celula - 28,
        })
      }
    }
    if (estilo.mostrarPosicoes) {
      retanguloArredondado(prancheta, x + 12, topo + 12, 52, 52, 26, tema.destaque)
      escrever(prancheta, String(indice + 1), x + 38, topo + 50, {
        tamanho: 28,
        peso: 800,
        cor: tema.sobreDestaque,
        alinhamento: 'center',
      })
    }
  })
  y += Math.ceil(itens / colunas) * (celula + espaco) + 30
  const larguraColuna = (larguraUtil(prancheta) - 30) / 2
  lista.itens.slice(0, itens).forEach((item, indice) => {
    const coluna = indice % 2
    const x = MARGEM_IMAGEM + coluna * (larguraColuna + 30)
    const linha = y + Math.floor(indice / 2) * alturaLegenda
    const largNumero = estilo.mostrarPosicoes
      ? escrever(prancheta, `${indice + 1}`, x, linha, {
          tamanho: tamanhoLegenda,
          peso: 800,
          cor: tema.destaque,
        }) + 14
      : 0
    const detalhe =
      estilo.conteudo === 'artistas'
        ? montarMetricaItem(estilo, { streams: item.streams, minutos: item.minutos }, true)
        : item.subtitulo
    const textoLinha = detalhe ? `${item.titulo} · ${detalhe}` : item.titulo
    escrever(prancheta, textoLinha, x + largNumero, linha, {
      tamanho: tamanhoLegenda,
      cor: tema.texto,
      larguraMaxima: larguraColuna - largNumero,
    })
  })
}

function desenharPodioLinha(
  prancheta: Prancheta,
  titulo: string,
  y: number,
  tamanhoBase: number,
  itens: { nome: string; detalhe: string; imagem: HTMLImageElement | null; circular?: boolean }[]
): number {
  const { tema, largura, estilo } = prancheta
  escrever(prancheta, titulo, largura / 2, y, {
    tamanho: 28,
    peso: 700,
    cor: tema.destaqueDois,
    alinhamento: 'center',
  })
  const topoBase = y + 50
  const ordem = [1, 0, 2]
  const cores = [tema.destaque, tema.destaqueDois, tema.destaqueTres]
  const larguraColuna = larguraUtil(prancheta) / 3
  let fundo = topoBase
  ordem.forEach((posicao, coluna) => {
    const item = itens[posicao]
    if (!item) return
    const tamanho = posicao === 0 ? tamanhoBase : Math.round(tamanhoBase * 0.78)
    const centro = MARGEM_IMAGEM + larguraColuna * coluna + larguraColuna / 2
    const topo = topoBase + (posicao === 0 ? 0 : tamanhoBase - tamanho + 30)
    if (estilo.mostrarCapas) {
      desenharCapa(
        prancheta,
        item.imagem,
        centro - tamanho / 2,
        topo,
        tamanho,
        item.circular ? tamanho / 2 : 16
      )
    } else {
      retanguloArredondado(
        prancheta,
        centro - tamanho / 2,
        topo,
        tamanho,
        tamanho,
        item.circular ? tamanho / 2 : 18,
        tema.cartao
      )
    }
    if (estilo.mostrarPosicoes) {
      retanguloArredondado(
        prancheta,
        centro - 30,
        topo + tamanho - 30,
        60,
        60,
        30,
        cores[posicao] ?? tema.destaque
      )
      escrever(prancheta, String(posicao + 1), centro, topo + tamanho + 12, {
        tamanho: 32,
        peso: 800,
        cor: tema.sobreDestaque,
        alinhamento: 'center',
      })
    }
    escrever(prancheta, item.nome, centro, topo + tamanho + 78, {
      tamanho: posicao === 0 ? 34 : 28,
      peso: 700,
      cor: tema.texto,
      alinhamento: 'center',
      larguraMaxima: larguraColuna - 16,
    })
    if (item.detalhe) {
      escrever(prancheta, item.detalhe, centro, topo + tamanho + 114, {
        tamanho: 24,
        cor: tema.textoSecundario,
        alinhamento: 'center',
        larguraMaxima: larguraColuna - 16,
      })
    }
    fundo = Math.max(fundo, topo + tamanho + 118)
  })
  return fundo
}

function desenharPodio(prancheta: Prancheta, dados: DadosDesenhoCapsula) {
  const { tema, altura, largura, estilo } = prancheta
  const { capsula } = dados
  const grande = altura >= ALTURA_GRANDE
  let y = desenharCabecalho(prancheta, capsula.rotulo, grande ? 150 : 110)
  const unicoBloco = estilo.conteudo !== 'ambos'
  const tamanhoBase = unicoBloco
    ? grande
      ? 330
      : altura >= ALTURA_MEDIA
        ? 260
        : 190
    : grande
      ? 280
      : altura >= ALTURA_MEDIA
        ? 200
        : 150

  if (estilo.conteudo !== 'musicas') {
    y = desenharPodioLinha(
      prancheta,
      'TOP ARTISTAS',
      y + (grande ? 120 : 80),
      tamanhoBase,
      capsula.topArtistas.slice(0, 3).map((artista, indice) => ({
        nome: artista.nomeArtista,
        detalhe: montarMetricaItem(estilo, {
          streams: artista.totalStreams,
          minutos: artista.totalMinutos,
        }),
        imagem: dados.fotosArtistas[indice] ?? null,
        circular: true,
      }))
    )
  }

  const precisa = tamanhoBase + 230
  if (
    estilo.conteudo !== 'artistas' &&
    (estilo.conteudo === 'musicas' || limiteInferior(prancheta) - y - 60 >= precisa)
  ) {
    y = desenharPodioLinha(
      prancheta,
      'TOP MÚSICAS',
      y + (grande ? 110 : 80),
      tamanhoBase,
      capsula.topMusicas.slice(0, 3).map((musica, indice) => ({
        nome: musica.nomeFaixa,
        detalhe:
          montarMetricaItem(
            estilo,
            {
              streams: musica.totalStreams,
              minutos: musica.totalMinutos,
            },
            true
          ) || musica.artistaPrincipal,
        imagem: dados.capasMusicas[indice] ?? null,
      }))
    )
  }

  const resumo = montarResumoMetricas(estilo, {
    minutos: capsula.totalMinutos,
    streams: capsula.totalStreams,
    faixasDistintas: capsula.faixasDistintas,
  })
  if (!resumo || limiteInferior(prancheta) - y < 90) return
  escrever(prancheta, resumo, largura / 2, Math.min(y + 110, limiteInferior(prancheta)), {
    tamanho: 36,
    peso: 800,
    cor: tema.destaque,
    alinhamento: 'center',
    larguraMaxima: larguraUtil(prancheta),
  })
}

function desenharRecibo(prancheta: Prancheta, dados: DadosDesenhoCapsula) {
  const { tema, largura, estilo } = prancheta
  const { capsula } = dados
  const lista = montarListaPrincipalCapsula(estilo, dados)
  const xCartao = MARGEM_IMAGEM
  const larguraCartao = larguraUtil(prancheta)
  const alturaLinha = 54
  const comCodigo = prancheta.altura >= ALTURA_MEDIA

  const totais: [string, string][] = []
  if (estilo.conteudo !== 'musicas' && capsula.topArtistas[0]) {
    totais.push(['ARTISTA DO MÊS', capsula.topArtistas[0].nomeArtista])
  }
  if (estilo.conteudo === 'musicas' && capsula.topMusicas[0]) {
    totais.push(['MÚSICA DO MÊS', capsula.topMusicas[0].nomeFaixa])
  }
  if (estilo.mostrarFaixasDistintas) {
    totais.push(['MÚSICAS DIFERENTES', numero(capsula.faixasDistintas)])
  }
  if (estilo.mostrarStreams) {
    totais.push(['STREAMS', numero(capsula.totalStreams)])
  }
  const valorTotalRodape = estilo.mostrarMinutos
    ? formatarTempoCapsula(capsula.totalMinutos, estilo.formatoTempo).toUpperCase()
    : estilo.mostrarStreams
      ? plural(capsula.totalStreams, 'STREAM', 'STREAMS').toUpperCase()
      : estilo.mostrarFaixasDistintas
        ? plural(capsula.faixasDistintas, 'FAIXA', 'FAIXAS').toUpperCase()
        : null

  const alturaCabecalhoRecibo = estilo.subtitulo ? 320 : 285
  const alturaRodapeRecibo =
    totais.length * 46 +
    (valorTotalRodape ? 110 : 40) +
    (comCodigo ? ALTURA_CODIGO_RECIBO + 40 : 40)
  const alturaFixa = alturaCabecalhoRecibo + alturaRodapeRecibo
  const espacoTotal = limiteInferior(prancheta) - TOPO_RECIBO
  const quantidade = quantidadeQueCabe(
    espacoTotal - alturaFixa,
    alturaLinha,
    Math.min(estilo.limiteItens, lista.itens.length)
  )
  const alturaCartao = Math.min(espacoTotal, alturaFixa + quantidade * alturaLinha)
  const topoCartao = TOPO_RECIBO + Math.max(0, (espacoTotal - alturaCartao) / 2)
  retanguloArredondado(prancheta, xCartao, topoCartao, larguraCartao, alturaCartao, 18, tema.cartao)
  const xTexto = xCartao + 50
  const xDireita = xCartao + larguraCartao - 50
  const larguraTexto = larguraCartao - 100
  const mono = { fonte: FONTE_MONO }
  const centro = largura / 2
  let y = topoCartao + 86

  escrever(prancheta, estilo.assinatura ? 'CIRQUEIRAX RECORDS' : estilo.titulo, centro, y, {
    ...mono,
    tamanho: 38,
    peso: 800,
    cor: tema.texto,
    alinhamento: 'center',
    larguraMaxima: larguraTexto,
  })
  y += 48
  const subtituloRecibo = estilo.assinatura
    ? textoTopoComPeriodo(prancheta, capsula.rotulo)
    : estilo.mostrarPeriodo
      ? capsula.rotulo.toUpperCase()
      : estilo.conteudo === 'artistas'
        ? 'TOP ARTISTAS'
        : 'RELATÓRIO MUSICAL'
  escrever(prancheta, subtituloRecibo, centro, y, {
    ...mono,
    tamanho: 25,
    cor: tema.textoSecundario,
    alinhamento: 'center',
    larguraMaxima: larguraTexto,
  })
  if (estilo.subtitulo) {
    y += 34
    escrever(prancheta, estilo.subtitulo.toUpperCase(), centro, y, {
      ...mono,
      tamanho: 22,
      cor: tema.apagado,
      alinhamento: 'center',
      larguraMaxima: larguraTexto,
    })
  }
  y += 44
  linhaTracejada(prancheta, xTexto, y, larguraTexto)
  y += 50
  escrever(prancheta, estilo.conteudo === 'artistas' ? 'ARTISTA' : 'ITEM', xTexto, y, {
    ...mono,
    tamanho: 26,
    peso: 700,
    cor: tema.textoSecundario,
  })
  const cabecalhoDireita =
    estilo.mostrarStreams && estilo.mostrarMinutos
      ? 'QTD    TEMPO'
      : estilo.mostrarStreams
        ? 'STREAMS'
        : estilo.mostrarMinutos
          ? 'TEMPO'
          : ''
  if (cabecalhoDireita) {
    escrever(prancheta, cabecalhoDireita, xDireita, y, {
      ...mono,
      tamanho: 26,
      peso: 700,
      cor: tema.textoSecundario,
      alinhamento: 'right',
    })
  }
  y += 18
  lista.itens.slice(0, quantidade).forEach((item, indice) => {
    const linha = y + (indice + 1) * alturaLinha
    const direita =
      estilo.mostrarStreams && estilo.mostrarMinutos
        ? `${String(item.streams).padStart(3, ' ')}x  ${String(Math.round(item.minutos)).padStart(4, ' ')}m`
        : estilo.mostrarStreams
          ? `${String(item.streams).padStart(3, ' ')}x`
          : estilo.mostrarMinutos
            ? formatarTempoCapsula(item.minutos, estilo.formatoTempo)
            : ''
    const larguraDireita = direita
      ? escrever(prancheta, direita, xDireita, linha, {
          ...mono,
          tamanho: 28,
          cor: tema.texto,
          alinhamento: 'right',
        })
      : 0
    const prefixo = estilo.mostrarPosicoes ? `${String(indice + 1).padStart(2, '0')} ` : ''
    escrever(prancheta, `${prefixo}${item.titulo}`, xTexto, linha, {
      ...mono,
      tamanho: 28,
      cor: tema.texto,
      larguraMaxima: larguraTexto - (larguraDireita ? larguraDireita + 30 : 0),
    })
  })
  y += (quantidade + 1) * alturaLinha - 10
  linhaTracejada(prancheta, xTexto, y, larguraTexto)
  totais.forEach(([rotulo, valor], indice) => {
    const linha = y + 48 + indice * 46
    const larguraRotulo = escrever(prancheta, rotulo, xTexto, linha, {
      ...mono,
      tamanho: 26,
      cor: tema.textoSecundario,
    })
    escrever(prancheta, valor, xDireita, linha, {
      ...mono,
      tamanho: 26,
      peso: 700,
      cor: tema.texto,
      alinhamento: 'right',
      larguraMaxima: larguraTexto - larguraRotulo - 30,
    })
  })
  y += 48 + totais.length * 46 + 10
  if (valorTotalRodape) {
    escrever(prancheta, 'TOTAL', xTexto, y, { ...mono, tamanho: 38, peso: 800, cor: tema.texto })
    escrever(prancheta, valorTotalRodape, xDireita, y, {
      ...mono,
      tamanho: 38,
      peso: 800,
      cor: tema.destaque,
      alinhamento: 'right',
    })
    y += 40
  }
  if (!comCodigo || y + 140 > topoCartao + alturaCartao) return
  desenharCodigoBarras(
    prancheta,
    capsula.rotulo,
    xTexto + larguraTexto * 0.15,
    y,
    larguraTexto * 0.7
  )
  escrever(prancheta, 'OBRIGADO PELA AUDIÊNCIA', centro, y + 132, {
    ...mono,
    tamanho: 24,
    cor: tema.textoSecundario,
    alinhamento: 'center',
  })
}

export const DESENHOS_MODELOS: Record<IdModeloImagemCapsula, DesenharModelo> = {
  classico: desenharClassico,
  poster: desenharPoster,
  grade: desenharGrade,
  podio: desenharPodio,
  recibo: desenharRecibo,
  ...DESENHOS_MODELOS_EXTRAS,
}
