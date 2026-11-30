import type { MinutosPorDiaCapsula } from '../types'
import {
  ALTURA_MEDIA,
  desenharCodigoBarras,
  formatarTempoCapsula,
  larguraUtil,
  limiteInferior,
  montarListaPrincipalCapsula,
  montarMetricaItem,
  montarResumoMetricas,
  numero,
  paisagem,
  plural,
  tamanhoQueCabe,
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

type IdModeloExtra = 'grafico' | 'numeros' | 'vinil' | 'revista' | 'ingresso' | 'player'

type DesenharModelo = (prancheta: Prancheta, dados: DadosDesenhoCapsula) => void

const COR_DISCO = '#0E0E0E'
const COR_SULCO = 'rgba(255, 255, 255, 0.07)'
const PROGRESSO_PLAYER = 0.68

function diaDePico(dias: MinutosPorDiaCapsula[]): MinutosPorDiaCapsula | null {
  return dias.reduce<MinutosPorDiaCapsula | null>(
    (pico, dia) => (dia.minutos > (pico?.minutos ?? 0) ? dia : pico),
    null
  )
}

function diasOuvindo(dias: MinutosPorDiaCapsula[]): number {
  return dias.filter((dia) => dia.minutos > 0).length
}

function desenharFilaPrincipal(
  prancheta: Prancheta,
  dados: DadosDesenhoCapsula,
  opcoes: { inicio: number; x: number; y: number; largura: number; limite: number; capa: number }
): number {
  const { tema, estilo } = prancheta
  const lista = montarListaPrincipalCapsula(estilo, dados)
  const restantes = lista.itens.slice(opcoes.inicio)
  const maximoFila = Math.min(Math.max(0, estilo.limiteItens - opcoes.inicio), restantes.length)
  if (maximoFila <= 0) return opcoes.y
  const disponivel = opcoes.limite - opcoes.y
  const alturaPadrao = estilo.mostrarCapas ? opcoes.capa + 22 : 70
  const usarDuasColunas =
    maximoFila > 4 && opcoes.largura >= 640 && Math.floor(disponivel / maximoFila) < 74
  const linhasPrevistas = usarDuasColunas ? Math.ceil(maximoFila / 2) : maximoFila
  const alturaItem = Math.max(
    estilo.mostrarCapas ? 64 : 50,
    Math.min(alturaPadrao, Math.floor(disponivel / Math.max(1, linhasPrevistas)))
  )
  const capaUsada = estilo.mostrarCapas ? Math.max(46, alturaItem - 14) : 0
  const quantidade = usarDuasColunas
    ? Math.min(maximoFila, Math.floor(disponivel / alturaItem) * 2)
    : quantidadeQueCabe(disponivel, alturaItem, maximoFila)

  const porColuna = usarDuasColunas ? Math.ceil(quantidade / 2) : quantidade
  const larguraColuna = usarDuasColunas ? (opcoes.largura - 28) / 2 : opcoes.largura

  restantes.slice(0, quantidade).forEach((item, indice) => {
    const coluna = usarDuasColunas ? Math.floor(indice / porColuna) : 0
    const linha = usarDuasColunas ? indice % porColuna : indice
    const xBase = opcoes.x + coluna * (larguraColuna + 28)
    const topo = opcoes.y + linha * alturaItem
    const posicao = opcoes.inicio + indice
    if (estilo.mostrarCapas) {
      desenharCapa(
        prancheta,
        item.imagem,
        xBase,
        topo,
        capaUsada,
        item.circular ? capaUsada / 2 : 10
      )
    }
    const xTexto = estilo.mostrarCapas ? xBase + capaUsada + 20 : xBase
    const larguraTexto = xBase + larguraColuna - xTexto
    const baseAltura = estilo.mostrarCapas ? capaUsada : alturaItem * 0.85
    const prefixo = estilo.mostrarPosicoes ? `${posicao + 1}. ` : ''
    const metrica = montarMetricaItem(estilo, { streams: item.streams, minutos: item.minutos })
    const linhaSecundaria =
      estilo.conteudo === 'artistas'
        ? metrica
        : [item.subtitulo, metrica].filter(Boolean).join(' · ')
    escrever(
      prancheta,
      `${prefixo}${item.titulo}`,
      xTexto,
      topo + baseAltura * (linhaSecundaria ? 0.44 : 0.62),
      {
        tamanho: Math.max(20, Math.round((capaUsada || 66) * 0.34)),
        peso: 700,
        cor: tema.texto,
        larguraMaxima: larguraTexto,
      }
    )
    if (linhaSecundaria) {
      escrever(prancheta, linhaSecundaria, xTexto, topo + baseAltura * 0.84, {
        tamanho: Math.max(17, Math.round((capaUsada || 66) * 0.26)),
        cor: tema.textoSecundario,
        larguraMaxima: larguraTexto,
      })
    }
  })
  return opcoes.y + porColuna * alturaItem
}

function desenharGrafico(prancheta: Prancheta, dados: DadosDesenhoCapsula) {
  const { tema, altura, largura, estilo } = prancheta
  const { capsula } = dados
  const dias = capsula.minutosPorDia
  const pico = diaDePico(dias)
  const ativos = diasOuvindo(dias)
  const fim = limiteInferior(prancheta)
  const util = larguraUtil(prancheta)
  let y = desenharCabecalho(prancheta, capsula.rotulo, altura >= ALTURA_MEDIA ? 150 : 110)

  if (estilo.mostrarMinutos || estilo.mostrarStreams || estilo.mostrarFaixasDistintas) {
    y += 105
    const destaqueTexto = estilo.mostrarMinutos
      ? formatarTempoCapsula(capsula.totalMinutos, estilo.formatoTempo)
      : estilo.mostrarStreams
        ? plural(capsula.totalStreams, 'stream', 'streams')
        : plural(capsula.faixasDistintas, 'faixa', 'faixas')
    escrever(prancheta, destaqueTexto, MARGEM_IMAGEM, y, {
      tamanho: 88,
      peso: 800,
      cor: tema.destaque,
      larguraMaxima: util,
    })
    y += 50
    const partesSub: string[] = [`${plural(ativos, 'dia', 'dias')} ouvindo`]
    if (estilo.mostrarMinutos) {
      partesSub.push(
        `média de ${formatarTempoCapsula(ativos ? capsula.totalMinutos / ativos : 0, estilo.formatoTempo)} por dia`
      )
    } else if (estilo.mostrarStreams) {
      partesSub.push(
        `média de ${Math.round(ativos ? capsula.totalStreams / ativos : 0)} streams/dia`
      )
    }
    escrever(prancheta, partesSub.join(' · '), MARGEM_IMAGEM, y, {
      tamanho: 30,
      cor: tema.textoSecundario,
      larguraMaxima: util,
    })
  }

  const espacoLista = altura >= ALTURA_MEDIA && !paisagem(prancheta) ? 420 : 0
  const topoGrafico = y + 105
  const baseGrafico = Math.max(topoGrafico + 160, fim - espacoLista - 70)
  const alturaGrafico = baseGrafico - topoGrafico
  const quantidade = Math.max(1, dias.length)
  const intervalo = quantidade > 20 ? 6 : 10
  const larguraBarra = (util - intervalo * (quantidade - 1)) / quantidade
  const maximo = Math.max(1, pico?.minutos ?? 1)

  if (pico) {
    const rotuloPico = estilo.mostrarMinutos
      ? `PICO: DIA ${pico.dia} · ${formatarTempoCapsula(pico.minutos, estilo.formatoTempo)}`
      : `PICO: DIA ${pico.dia}`
    escrever(prancheta, rotuloPico, MARGEM_IMAGEM, topoGrafico - 30, {
      tamanho: 26,
      peso: 700,
      cor: tema.destaqueDois,
      larguraMaxima: util,
    })
  }
  dias.forEach((dia, indice) => {
    const alturaBarra = Math.max(6, (dia.minutos / maximo) * alturaGrafico)
    const x = MARGEM_IMAGEM + indice * (larguraBarra + intervalo)
    retanguloArredondado(
      prancheta,
      x,
      baseGrafico - alturaBarra,
      larguraBarra,
      alturaBarra,
      Math.min(larguraBarra / 2, 10),
      dia === pico ? tema.destaque : tema.apagado
    )
  })
  const primeiro = dias[0]
  const ultimo = dias[dias.length - 1]
  if (primeiro && ultimo) {
    escrever(prancheta, `dia ${primeiro.dia}`, MARGEM_IMAGEM, baseGrafico + 40, {
      tamanho: 24,
      cor: tema.textoSecundario,
    })
    escrever(prancheta, `dia ${ultimo.dia}`, largura - MARGEM_IMAGEM, baseGrafico + 40, {
      tamanho: 24,
      cor: tema.textoSecundario,
      alinhamento: 'right',
    })
  }
  if (!espacoLista) return

  let yLista = baseGrafico + 110
  escrever(
    prancheta,
    estilo.conteudo === 'artistas' ? 'TOP ARTISTAS' : 'O QUE MAIS TOCOU',
    MARGEM_IMAGEM,
    yLista,
    {
      tamanho: 28,
      peso: 700,
      cor: tema.destaqueTres,
    }
  )
  yLista += 30
  desenharFilaPrincipal(prancheta, dados, {
    inicio: 0,
    x: MARGEM_IMAGEM,
    y: yLista,
    largura: util,
    limite: fim,
    capa: 88,
  })
}

function desenharNumeros(prancheta: Prancheta, dados: DadosDesenhoCapsula) {
  const { tema, altura, estilo } = prancheta
  const { capsula } = dados
  const pico = diaDePico(capsula.minutosPorDia)
  const ativos = diasOuvindo(capsula.minutosPorDia)
  const fim = limiteInferior(prancheta)
  const util = larguraUtil(prancheta)
  let y = desenharCabecalho(prancheta, capsula.rotulo, altura >= ALTURA_MEDIA ? 150 : 110)

  const blocos: [string, string][] = []
  if (estilo.mostrarMinutos) {
    blocos.push([
      estilo.formatoTempo === 'horas'
        ? 'HORAS OUVIDAS'
        : estilo.formatoTempo === 'minutos'
          ? 'MINUTOS OUVIDOS'
          : 'TEMPO OUVIDO',
      formatarTempoCapsula(capsula.totalMinutos, estilo.formatoTempo),
    ])
  }
  if (estilo.mostrarStreams) {
    blocos.push(['STREAMS', numero(capsula.totalStreams)])
  }
  if (estilo.mostrarFaixasDistintas) {
    blocos.push(['MÚSICAS DIFERENTES', numero(capsula.faixasDistintas)])
  }
  blocos.push(['DIAS OUVINDO', numero(ativos)])
  if (estilo.mostrarMinutos) {
    blocos.push([
      'MÉDIA POR DIA',
      formatarTempoCapsula(ativos ? capsula.totalMinutos / ativos : 0, estilo.formatoTempo),
    ])
  }
  blocos.push(['DIA MAIS OUVIDO', pico ? `dia ${pico.dia}` : '—'])

  const colunas = paisagem(prancheta) ? 3 : 2
  const espaco = 24
  const larguraBloco = (util - espaco * (colunas - 1)) / colunas
  const alturaBloco = altura >= ALTURA_MEDIA ? 220 : 170
  y += 66
  const destaques = altura >= ALTURA_MEDIA ? 260 : 0
  const linhas = quantidadeQueCabe(
    fim - y - destaques,
    alturaBloco + espaco,
    Math.ceil(blocos.length / colunas)
  )
  blocos.slice(0, linhas * colunas).forEach(([rotulo, valor], indice) => {
    const x = MARGEM_IMAGEM + (indice % colunas) * (larguraBloco + espaco)
    const topo = y + Math.floor(indice / colunas) * (alturaBloco + espaco)
    retanguloArredondado(prancheta, x, topo, larguraBloco, alturaBloco, 28, tema.cartao)
    escrever(prancheta, rotulo, x + 32, topo + 56, {
      tamanho: 24,
      peso: 700,
      cor: tema.textoSecundario,
      larguraMaxima: larguraBloco - 64,
    })
    escrever(prancheta, valor, x + 32, topo + alturaBloco - 44, {
      tamanho: tamanhoQueCabe(
        prancheta,
        valor,
        larguraBloco - 64,
        altura >= ALTURA_MEDIA ? 80 : 62
      ),
      peso: 800,
      cor: indice === 0 ? tema.destaque : tema.texto,
    })
  })
  if (!destaques) return

  y += linhas * (alturaBloco + espaco) + 70
  const artista = capsula.topArtistas[0]
  const musica = capsula.topMusicas[0]
  if (estilo.conteudo !== 'musicas' && artista && y + 90 < fim) {
    escrever(prancheta, 'ARTISTA DO MÊS', MARGEM_IMAGEM, y, {
      tamanho: 26,
      peso: 700,
      cor: tema.destaqueDois,
    })
    escrever(prancheta, artista.nomeArtista, MARGEM_IMAGEM, y + 62, {
      tamanho: 54,
      peso: 800,
      cor: tema.texto,
      larguraMaxima: util,
    })
    y += 140
  }
  if (estilo.conteudo !== 'artistas' && musica && y + 90 < fim) {
    escrever(prancheta, 'MÚSICA DO MÊS', MARGEM_IMAGEM, y, {
      tamanho: 26,
      peso: 700,
      cor: tema.destaqueTres,
    })
    escrever(prancheta, `${musica.nomeFaixa} · ${musica.artistaPrincipal}`, MARGEM_IMAGEM, y + 62, {
      tamanho: 46,
      peso: 800,
      cor: tema.texto,
      larguraMaxima: util,
    })
  }
}

function desenharDisco(prancheta: Prancheta, x: number, y: number, raio: number) {
  const { contexto, tema } = prancheta
  contexto.save()
  contexto.fillStyle = COR_DISCO
  contexto.beginPath()
  contexto.arc(x, y, raio, 0, Math.PI * 2)
  contexto.fill()
  contexto.strokeStyle = COR_SULCO
  contexto.lineWidth = 2
  for (let sulco = raio * 0.42; sulco < raio * 0.96; sulco += raio * 0.05) {
    contexto.beginPath()
    contexto.arc(x, y, sulco, 0, Math.PI * 2)
    contexto.stroke()
  }
  contexto.fillStyle = tema.destaque
  contexto.beginPath()
  contexto.arc(x, y, raio * 0.32, 0, Math.PI * 2)
  contexto.fill()
  contexto.fillStyle = COR_DISCO
  contexto.beginPath()
  contexto.arc(x, y, raio * 0.04, 0, Math.PI * 2)
  contexto.fill()
  contexto.restore()
}

function desenharVinil(prancheta: Prancheta, dados: DadosDesenhoCapsula) {
  const { tema, altura, largura, estilo } = prancheta
  const { capsula } = dados
  const lista = montarListaPrincipalCapsula(estilo, dados)
  const destaque = lista.itens[0]
  const fim = limiteInferior(prancheta)
  const util = larguraUtil(prancheta)
  const deitado = paisagem(prancheta)
  let y = desenharCabecalho(prancheta, capsula.rotulo, altura >= ALTURA_MEDIA ? 150 : 110) + 64

  const espacoAltura = fim - y
  const capa = Math.round(
    Math.min(deitado ? util * 0.38 : util / 1.4, espacoAltura * (deitado ? 0.92 : 0.42))
  )
  const conjunto = capa * 1.4
  const xCapa = deitado ? MARGEM_IMAGEM : (largura - conjunto) / 2
  desenharDisco(prancheta, xCapa + capa * 0.92, y + capa / 2, capa * 0.48)
  if (estilo.mostrarCapas) {
    desenharCapa(prancheta, destaque?.imagem ?? null, xCapa, y, capa, 8)
  } else {
    retanguloArredondado(prancheta, xCapa, y, capa, capa, 8, tema.cartao)
  }

  const xTexto = deitado ? xCapa + conjunto + 60 : MARGEM_IMAGEM
  const larguraTexto = deitado ? largura - xTexto - MARGEM_IMAGEM : util
  y = deitado ? y + 40 : y + capa + 86
  if (!destaque) return
  escrever(prancheta, estilo.conteudo === 'artistas' ? 'ARTISTA #1' : 'NO REPEAT', xTexto, y, {
    tamanho: 26,
    peso: 700,
    cor: tema.destaqueDois,
  })
  escrever(prancheta, destaque.titulo, xTexto, y + 70, {
    tamanho: tamanhoQueCabe(prancheta, destaque.titulo, larguraTexto, 64),
    peso: 800,
    cor: tema.texto,
    larguraMaxima: larguraTexto,
  })
  const metricaDestaque = montarMetricaItem(estilo, {
    streams: destaque.streams,
    minutos: destaque.minutos,
  })
  const linhaSub =
    estilo.conteudo === 'artistas'
      ? metricaDestaque
      : [destaque.subtitulo, metricaDestaque].filter(Boolean).join(' · ')
  if (linhaSub) {
    escrever(prancheta, linhaSub, xTexto, y + 118, {
      tamanho: 30,
      cor: tema.textoSecundario,
      larguraMaxima: larguraTexto,
    })
  }
  y += 170
  const restantes = lista.itens.slice(1)
  const maxRestantes = Math.min(Math.max(0, estilo.limiteItens - 1), restantes.length)
  const espacoLadoA = fim - y - 24
  const alturaLinha = Math.max(
    40,
    Math.min(64, Math.floor(espacoLadoA / Math.max(1, maxRestantes)))
  )
  const quantidade = quantidadeQueCabe(espacoLadoA, alturaLinha, maxRestantes)
  if (!quantidade) return
  escrever(prancheta, estilo.conteudo === 'artistas' ? 'LINEUP' : 'LADO A', xTexto, y, {
    tamanho: 24,
    peso: 700,
    cor: tema.destaqueTres,
    fonte: FONTE_MONO,
  })
  restantes.slice(0, quantidade).forEach((item, indice) => {
    const topo = y + 20 + indice * alturaLinha
    linhaTracejada(prancheta, xTexto, topo, larguraTexto)
    const deslocamento = estilo.mostrarPosicoes ? 74 : 0
    const tamanhoItem = alturaLinha < 50 ? 23 : 28
    if (estilo.mostrarPosicoes) {
      escrever(prancheta, `A${indice + 2}`, xTexto, topo + alturaLinha * 0.72, {
        tamanho: tamanhoItem - 2,
        peso: 700,
        cor: tema.apagado,
        fonte: FONTE_MONO,
      })
    }
    const detalhe =
      estilo.conteudo === 'artistas'
        ? montarMetricaItem(estilo, { streams: item.streams, minutos: item.minutos }, true)
        : item.subtitulo
    const textoItem = detalhe ? `${item.titulo} — ${detalhe}` : item.titulo
    escrever(prancheta, textoItem, xTexto + deslocamento, topo + alturaLinha * 0.72, {
      tamanho: tamanhoItem,
      peso: 600,
      cor: tema.texto,
      larguraMaxima: larguraTexto - deslocamento,
    })
  })
}

function desenharRevista(prancheta: Prancheta, dados: DadosDesenhoCapsula) {
  const { tema, largura, altura, estilo } = prancheta
  const { capsula } = dados
  const fim = limiteInferior(prancheta)
  const util = larguraUtil(prancheta)
  const deitado = paisagem(prancheta)
  const titulo = estilo.titulo
  const tamanhoTitulo = tamanhoQueCabe(
    prancheta,
    titulo,
    util,
    altura >= ALTURA_MEDIA ? 170 : 130,
    900
  )
  let y = 90 + tamanhoTitulo
  escrever(prancheta, titulo, largura / 2, y, {
    tamanho: tamanhoTitulo,
    peso: 900,
    cor: tema.texto,
    alinhamento: 'center',
  })
  y += 26
  retanguloArredondado(prancheta, MARGEM_IMAGEM, y, util, 4, 0, tema.destaque)
  y += 46
  if (estilo.mostrarPeriodo) {
    escrever(prancheta, `EDIÇÃO ${capsula.rotulo.toUpperCase()}`, MARGEM_IMAGEM, y, {
      tamanho: 26,
      peso: 700,
      cor: tema.destaque,
      larguraMaxima: util / 2,
    })
  } else if (estilo.subtitulo) {
    escrever(prancheta, estilo.subtitulo.toUpperCase(), MARGEM_IMAGEM, y, {
      tamanho: 26,
      peso: 700,
      cor: tema.destaque,
      larguraMaxima: util / 2,
    })
  }
  const metricaTopo = estilo.mostrarStreams
    ? plural(capsula.totalStreams, 'STREAM', 'STREAMS')
    : estilo.mostrarMinutos
      ? formatarTempoCapsula(capsula.totalMinutos, estilo.formatoTempo).toUpperCase()
      : ''
  if (metricaTopo) {
    escrever(prancheta, metricaTopo, largura - MARGEM_IMAGEM, y, {
      tamanho: 26,
      peso: 700,
      cor: tema.textoSecundario,
      alinhamento: 'right',
    })
  }
  y += 40

  const capa = Math.round(
    Math.min(
      deitado ? util * 0.4 : util,
      (fim - y) * (deitado ? 0.95 : altura >= ALTURA_MEDIA ? 0.54 : 0.48)
    )
  )
  const xCapa = deitado ? MARGEM_IMAGEM : (largura - capa) / 2
  const imagemCapa =
    estilo.conteudo === 'artistas'
      ? (dados.fotosArtistas[0] ?? dados.capasMusicas[0] ?? null)
      : (dados.capasMusicas[0] ?? null)
  if (estilo.mostrarCapas) {
    desenharCapa(prancheta, imagemCapa, xCapa, y, capa, 6)
  } else {
    retanguloArredondado(prancheta, xCapa, y, capa, capa * 0.5, 10, tema.cartao)
  }

  const alturaCapaUsada = estilo.mostrarCapas ? capa : capa * 0.5
  const xTexto = deitado ? xCapa + capa + 60 : MARGEM_IMAGEM
  const larguraTexto = deitado ? largura - xTexto - MARGEM_IMAGEM : util
  let yTexto = deitado ? y + 50 : y + alturaCapaUsada + 78
  const artista = capsula.topArtistas[0]
  const musica = capsula.topMusicas[0]

  if (estilo.conteudo !== 'musicas' && artista && yTexto + 80 < fim) {
    escrever(prancheta, 'O ARTISTA DO MÊS', xTexto, yTexto, {
      tamanho: 26,
      peso: 700,
      cor: tema.destaqueDois,
    })
    escrever(prancheta, artista.nomeArtista.toUpperCase(), xTexto, yTexto + 72, {
      tamanho: tamanhoQueCabe(prancheta, artista.nomeArtista.toUpperCase(), larguraTexto, 76, 900),
      peso: 900,
      cor: tema.destaque,
    })
    yTexto += 136
  } else if (estilo.conteudo === 'musicas' && musica && yTexto + 80 < fim) {
    escrever(prancheta, 'A MÚSICA DO MÊS', xTexto, yTexto, {
      tamanho: 26,
      peso: 700,
      cor: tema.destaqueDois,
    })
    escrever(prancheta, musica.nomeFaixa.toUpperCase(), xTexto, yTexto + 72, {
      tamanho: tamanhoQueCabe(prancheta, musica.nomeFaixa.toUpperCase(), larguraTexto, 72, 900),
      peso: 900,
      cor: tema.destaque,
    })
    yTexto += 136
  }

  const manchetes = [
    estilo.mostrarMinutos
      ? `${formatarTempoCapsula(capsula.totalMinutos, estilo.formatoTempo)} de música`
      : null,
    estilo.mostrarFaixasDistintas
      ? `${plural(capsula.faixasDistintas, 'música diferente', 'músicas diferentes')}`
      : null,
    estilo.conteudo !== 'artistas' && musica ? `"${musica.nomeFaixa}" no topo` : null,
    estilo.conteudo === 'artistas' && capsula.topArtistas[1]
      ? `Também em alta: ${capsula.topArtistas[1].nomeArtista}`
      : null,
    estilo.conteudo !== 'artistas' && capsula.topAlbuns[0]
      ? `Álbum do mês: ${capsula.topAlbuns[0].album}`
      : null,
  ].filter((manchete): manchete is string => manchete !== null)

  manchetes.forEach((manchete) => {
    if (yTexto + 10 > fim) return
    escrever(prancheta, `+ ${manchete}`, xTexto, yTexto, {
      tamanho: 34,
      peso: 700,
      cor: tema.texto,
      larguraMaxima: larguraTexto,
    })
    yTexto += 56
  })
}

function desenharIngresso(prancheta: Prancheta, dados: DadosDesenhoCapsula) {
  const { tema, altura, largura, estilo } = prancheta
  const { capsula } = dados
  const fim = limiteInferior(prancheta)
  const topo = altura >= ALTURA_MEDIA ? 130 : 90
  const alturaIngresso = fim - topo
  const alturaCanhoto = Math.min(260, alturaIngresso * 0.26)
  const xDentro = MARGEM_IMAGEM + 50
  const larguraDentro = larguraUtil(prancheta) - 100
  retanguloArredondado(
    prancheta,
    MARGEM_IMAGEM,
    topo,
    larguraUtil(prancheta),
    alturaIngresso,
    36,
    tema.cartao
  )

  let y = topo + 90
  escrever(prancheta, `${estilo.titulo} APRESENTA`, xDentro, y, {
    tamanho: 26,
    peso: 700,
    cor: tema.destaque,
    larguraMaxima: larguraDentro,
    fonte: FONTE_MONO,
  })
  const listaNomes =
    estilo.conteudo === 'musicas'
      ? capsula.topMusicas.map((musica) => musica.nomeFaixa)
      : capsula.topArtistas.map((artista) => artista.nomeArtista)
  const atracao = listaNomes[0]?.toUpperCase() ?? capsula.rotulo.toUpperCase()
  const tamanhoAtracao = tamanhoQueCabe(
    prancheta,
    atracao,
    larguraDentro,
    altura >= ALTURA_MEDIA ? 128 : 94,
    900
  )
  y += 30 + tamanhoAtracao
  escrever(prancheta, atracao, xDentro, y, { tamanho: tamanhoAtracao, peso: 900, cor: tema.texto })
  const limiteCorpo = fim - alturaCanhoto - 40
  const convidados = listaNomes.slice(1, estilo.limiteItens)
  if (convidados.length && y + 70 < limiteCorpo) {
    y += 64
    escrever(prancheta, `com ${convidados.join(' · ')}`, xDentro, y, {
      tamanho: 34,
      peso: 600,
      cor: tema.textoSecundario,
      larguraMaxima: larguraDentro,
    })
  }
  const informacoes: [string, string][] = []
  if (estilo.mostrarPeriodo) informacoes.push(['TEMPORADA', capsula.rotulo])
  if (estilo.mostrarStreams) informacoes.push(['SESSÕES', numero(capsula.totalStreams)])
  if (estilo.mostrarMinutos) {
    informacoes.push(['DURAÇÃO', formatarTempoCapsula(capsula.totalMinutos, estilo.formatoTempo)])
  }
  const yInformacoes = Math.min(limiteCorpo - 20, y + (altura >= ALTURA_MEDIA ? 220 : 120))
  if (informacoes.length > 0 && yInformacoes - 40 > y) {
    const larguraInformacao = larguraDentro / informacoes.length
    informacoes.forEach(([rotulo, valor], indice) => {
      const x = xDentro + indice * larguraInformacao
      escrever(prancheta, rotulo, x, yInformacoes - 44, {
        tamanho: 22,
        peso: 700,
        cor: tema.apagado,
        fonte: FONTE_MONO,
      })
      escrever(prancheta, valor, x, yInformacoes, {
        tamanho: 34,
        peso: 800,
        cor: tema.texto,
        larguraMaxima: larguraInformacao - 20,
      })
    })
  }
  const yPicote = fim - alturaCanhoto
  linhaTracejada(prancheta, MARGEM_IMAGEM + 20, yPicote, larguraUtil(prancheta) - 40)
  const textoCanhoto = estilo.mostrarFaixasDistintas
    ? `ADMITE UM · ${plural(capsula.faixasDistintas, 'FAIXA', 'FAIXAS')}`
    : estilo.subtitulo
      ? `ADMITE UM · ${estilo.subtitulo.toUpperCase()}`
      : 'ADMITE UM'
  escrever(prancheta, textoCanhoto, xDentro, yPicote + 60, {
    tamanho: 26,
    peso: 700,
    cor: tema.textoSecundario,
    fonte: FONTE_MONO,
    larguraMaxima: larguraDentro,
  })
  const larguraCodigo = Math.min(larguraDentro, largura * 0.5)
  if (alturaCanhoto >= 200)
    desenharCodigoBarras(prancheta, capsula.rotulo, xDentro, yPicote + 90, larguraCodigo)
}

function desenharControles(prancheta: Prancheta, centro: number, y: number, raio: number) {
  const { contexto, tema } = prancheta
  contexto.save()
  contexto.fillStyle = tema.destaque
  contexto.beginPath()
  contexto.arc(centro, y, raio, 0, Math.PI * 2)
  contexto.fill()
  contexto.fillStyle = tema.sobreDestaque
  contexto.fillRect(centro - raio * 0.28, y - raio * 0.36, raio * 0.18, raio * 0.72)
  contexto.fillRect(centro + raio * 0.1, y - raio * 0.36, raio * 0.18, raio * 0.72)
  contexto.fillStyle = tema.texto
  for (const direcao of [-1, 1]) {
    const x = centro + direcao * raio * 2.6
    contexto.beginPath()
    contexto.moveTo(x - direcao * raio * 0.4, y - raio * 0.42)
    contexto.lineTo(x + direcao * raio * 0.3, y)
    contexto.lineTo(x - direcao * raio * 0.4, y + raio * 0.42)
    contexto.closePath()
    contexto.fill()
    contexto.fillRect(
      x + direcao * raio * 0.3 - (direcao > 0 ? 0 : raio * 0.12),
      y - raio * 0.42,
      raio * 0.12,
      raio * 0.84
    )
  }
  contexto.restore()
}

function desenharPlayer(prancheta: Prancheta, dados: DadosDesenhoCapsula) {
  const { tema, altura, largura, estilo } = prancheta
  const { capsula } = dados
  const lista = montarListaPrincipalCapsula(estilo, dados)
  const destaque = lista.itens[0]
  const fim = limiteInferior(prancheta)
  const util = larguraUtil(prancheta)
  const deitado = paisagem(prancheta)
  let y = altura >= ALTURA_MEDIA ? 140 : 100
  const cabecalhoPlayer = estilo.mostrarPeriodo
    ? `${estilo.titulo} · ${capsula.rotulo.toUpperCase()}`
    : estilo.titulo
  escrever(prancheta, cabecalhoPlayer, largura / 2, y, {
    tamanho: 26,
    peso: 700,
    cor: tema.textoSecundario,
    alinhamento: 'center',
    larguraMaxima: util,
  })
  y += 50
  const capa = Math.round(
    Math.min(deitado ? util * 0.4 : util * 0.84, (fim - y) * (deitado ? 0.95 : 0.44))
  )
  const xCapa = deitado ? MARGEM_IMAGEM : (largura - capa) / 2
  if (estilo.mostrarCapas) {
    desenharCapa(
      prancheta,
      destaque?.imagem ?? null,
      xCapa,
      y,
      capa,
      destaque?.circular ? capa / 2 : 16
    )
  } else {
    retanguloArredondado(prancheta, xCapa, y, capa, capa * 0.45, 16, tema.cartao)
  }
  if (!destaque) return

  const alturaCapaUsada = estilo.mostrarCapas ? capa : capa * 0.45
  const xTexto = deitado ? xCapa + capa + 70 : xCapa
  const larguraTexto = deitado ? largura - xTexto - MARGEM_IMAGEM : capa
  let yTexto = deitado ? y + 70 : y + alturaCapaUsada + 78
  escrever(prancheta, destaque.titulo, xTexto, yTexto, {
    tamanho: tamanhoQueCabe(prancheta, destaque.titulo, larguraTexto, 58),
    peso: 800,
    cor: tema.texto,
    larguraMaxima: larguraTexto,
  })
  const subPlayer =
    estilo.conteudo === 'artistas' ? estilo.subtitulo || 'Artista mais ouvido' : destaque.subtitulo
  escrever(prancheta, subPlayer, xTexto, yTexto + 48, {
    tamanho: 32,
    cor: tema.textoSecundario,
    larguraMaxima: larguraTexto,
  })
  yTexto += 96
  retanguloArredondado(prancheta, xTexto, yTexto, larguraTexto, 8, 4, tema.apagado)
  retanguloArredondado(
    prancheta,
    xTexto,
    yTexto,
    larguraTexto * PROGRESSO_PLAYER,
    8,
    4,
    tema.destaque
  )
  const { contexto } = prancheta
  contexto.fillStyle = tema.texto
  contexto.beginPath()
  contexto.arc(xTexto + larguraTexto * PROGRESSO_PLAYER, yTexto + 4, 13, 0, Math.PI * 2)
  contexto.fill()
  if (estilo.mostrarStreams) {
    escrever(prancheta, plural(destaque.streams, 'play', 'plays'), xTexto, yTexto + 46, {
      tamanho: 24,
      cor: tema.textoSecundario,
    })
  }
  if (estilo.mostrarMinutos) {
    escrever(
      prancheta,
      formatarTempoCapsula(destaque.minutos, estilo.formatoTempo),
      xTexto + larguraTexto,
      yTexto + 46,
      {
        tamanho: 24,
        cor: tema.textoSecundario,
        alinhamento: 'right',
      }
    )
  }
  const resumoExtra = montarResumoMetricas(
    { ...estilo, mostrarMinutos: false, mostrarStreams: false },
    { faixasDistintas: capsula.faixasDistintas }
  )
  if (!estilo.mostrarStreams && !estilo.mostrarMinutos && resumoExtra) {
    escrever(prancheta, resumoExtra, xTexto, yTexto + 46, {
      tamanho: 24,
      cor: tema.textoSecundario,
    })
  }
  yTexto += 116
  if (yTexto + 40 > fim) return
  desenharControles(prancheta, xTexto + larguraTexto / 2, yTexto, 46)
  yTexto += 108
  if (yTexto + 100 > fim) return
  escrever(
    prancheta,
    estilo.conteudo === 'artistas' ? 'PRÓXIMOS ARTISTAS' : 'A SEGUIR',
    xTexto,
    yTexto,
    {
      tamanho: 26,
      peso: 700,
      cor: tema.destaqueTres,
    }
  )
  desenharFilaPrincipal(prancheta, dados, {
    inicio: 1,
    x: xTexto,
    y: yTexto + 30,
    largura: larguraTexto,
    limite: fim,
    capa: 82,
  })
}

export const DESENHOS_MODELOS_EXTRAS: Record<IdModeloExtra, DesenharModelo> = {
  grafico: desenharGrafico,
  numeros: desenharNumeros,
  vinil: desenharVinil,
  revista: desenharRevista,
  ingresso: desenharIngresso,
  player: desenharPlayer,
}
