;(() => {
  if (globalThis.__cirqueiraxConteudo) return
  globalThis.__cirqueiraxConteudo = true
  const ORIGEM = 'cirqueirax-youtube-music'
  const INTERVALO_MS = 1000
  const INTERVALO_PROGRESSO_MS = 5000
  const SALTO_MINIMO_MS = 3000
  const INTERVALO_TEMPO_REAL_MS = 2000
  const INTERVALO_TEMPO_REAL_PARADO_MS = 10000
  const ESTADOS_TOCANDO = [1, 3]
  const ESTADO_TERMINOU = 0
  const DELTA_MAXIMO_MS = 2500
  const MS_MINIMO_PARA_REGISTRAR = 3000
  const VALIDADE_DADOS_PLAYER_MS = 5000
  const FRACAO_OUVIDA_COMPLETA = 0.9
  const MS_FINAL_DA_MUSICA = 5000
  const SEGUNDOS_INICIO_DA_MUSICA = 3
  const SEPARADOR_BYLINE = '•'
  const CHAVE_ABA = 'aba'
  const CHAVE_TODOS_VIDEOS = 'registrarTodosVideos'
  const CATEGORIA_MUSICA = 'Music'
  const NO_YOUTUBE_NORMAL = location.hostname === 'www.youtube.com'
  const INTERVALO_PRESENCA_MS = 5000
  const PADRAO_VIDEO_ID = /^[A-Za-z0-9_-]{11}$/
  const PADRAO_CAPA =
    /^https:\/\/(lh3\.googleusercontent\.com|yt3\.googleusercontent\.com|yt3\.ggpht\.com|i\.ytimg\.com)\//

  let dadosPlayer = null
  let dadosPlayerEm = 0
  let atual = null
  let ultimoTick = Date.now()
  let ultimaPresenca = 0
  let ultimoAgora = { chave: '', em: 0 }
  let registrarTodosVideos = false

  chrome.storage.local
    .get(CHAVE_TODOS_VIDEOS)
    .then((dados) => {
      registrarTodosVideos = Boolean(dados[CHAVE_TODOS_VIDEOS])
    })
    .catch(() => undefined)
  chrome.storage.onChanged.addListener((mudancas) => {
    if (CHAVE_TODOS_VIDEOS in mudancas) registrarTodosVideos = Boolean(mudancas[CHAVE_TODOS_VIDEOS].newValue)
  })

  window.addEventListener('message', (evento) => {
    if (evento.source !== window || evento.data?.origem !== ORIGEM) return
    const estadoAnterior = dadosPlayer?.estadoPlayer
    dadosPlayer = evento.data.dados
    dadosPlayerEm = Date.now()
    if (estadoAnterior !== dadosPlayer?.estadoPlayer) tick()
  })

  function dadosPlayerRecentes() {
    return dadosPlayer && Date.now() - dadosPlayerEm < VALIDADE_DADOS_PLAYER_MS ? dadosPlayer : null
  }

  function lerVideo() {
    return document.querySelector('#movie_player video') ?? document.querySelector('video')
  }

  function estadoDoPlayer() {
    const estado = dadosPlayerRecentes()?.estadoPlayer
    return Number.isInteger(estado) ? estado : null
  }

  function estaTocando(video) {
    const estado = estadoDoPlayer()
    if (estado !== null) return ESTADOS_TOCANDO.includes(estado)
    return !video.paused && !video.ended
  }

  function terminouDeTocar(video) {
    return estadoDoPlayer() === ESTADO_TERMINOU || video.ended
  }

  function texto(seletor) {
    return document.querySelector(seletor)?.textContent?.trim() ?? ''
  }

  function lerVideoId() {
    const doPlayer = dadosPlayerRecentes()?.videoId
    if (doPlayer && PADRAO_VIDEO_ID.test(doPlayer)) return doPlayer
    const daUrl = new URL(location.href).searchParams.get('v')
    return daUrl && PADRAO_VIDEO_ID.test(daUrl) ? daUrl : null
  }

  function lerCanal() {
    const primeiro = texto('ytmusic-player-bar .byline').split(SEPARADOR_BYLINE)[0]?.trim()
    return primeiro || dadosPlayerRecentes()?.autor || ''
  }

  function videoDeMusica() {
    if (!NO_YOUTUBE_NORMAL) return true
    const dados = dadosPlayerRecentes()
    if (!dados || dados.ehShort) return false
    return registrarTodosVideos || dados.categoria === CATEGORIA_MUSICA
  }

  function lerCapa(videoId) {
    if (NO_YOUTUBE_NORMAL) return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
    const endereco = document.querySelector('ytmusic-player-bar img.image')?.src ?? ''
    return PADRAO_CAPA.test(endereco) ? endereco : null
  }

  function emAnuncio() {
    return (
      Boolean(dadosPlayerRecentes()?.anuncio) ||
      Boolean(document.querySelector('#movie_player.ad-showing'))
    )
  }

  function posicaoSegundos(video) {
    const doPlayer = dadosPlayerRecentes()?.posicaoS
    return Number.isFinite(doPlayer) ? doPlayer : video.currentTime
  }

  function duracaoSegundos(video) {
    const doPlayer = dadosPlayerRecentes()?.duracaoS
    if (Number.isFinite(doPlayer) && doPlayer > 0) return doPlayer
    return Number.isFinite(video.duration) && video.duration > 0 ? video.duration : null
  }

  function lerMusica(video) {
    const videoId = lerVideoId()
    const titulo = dadosPlayerRecentes()?.titulo || texto('ytmusic-player-bar .title')
    if (!videoId || !titulo || !videoDeMusica()) return null
    const duracao = emAnuncio() ? null : duracaoSegundos(video)
    const duracaoMs = duracao ? Math.round(duracao * 1000) : null
    return { videoId, titulo, canal: lerCanal(), urlCapa: lerCapa(videoId), duracaoMs }
  }

  function posicaoInicial(musica, video) {
    const posicao = posicaoSegundos(video)
    const limite = musica.duracaoMs ? musica.duracaoMs / 1000 : null
    return limite !== null && posicao > limite ? 0 : posicao
  }

  function novaReproducao(musica, video, agora) {
    return {
      ...musica,
      idReproducao: crypto.randomUUID(),
      iniciadoEmMs: agora - Math.round(posicaoInicial(musica, video) * 1000),
      msOuvidos: 0,
      tocando: false,
      ultimaPosicaoMs: 0,
      terminou: false,
      enviada: false,
      ultimoEnvioMs: 0,
      msNoUltimoEnvio: 0,
    }
  }

  function reiniciou(reproducao, video) {
    return (
      Boolean(reproducao.duracaoMs) &&
      reproducao.ultimaPosicaoMs >= reproducao.duracaoMs - MS_FINAL_DA_MUSICA &&
      posicaoSegundos(video) < SEGUNDOS_INICIO_DA_MUSICA
    )
  }

  function ouviuAteOFim(reproducao, repetiu) {
    if (repetiu || reproducao.terminou) return true
    if (!reproducao.duracaoMs) return false
    return reproducao.ultimaPosicaoMs >= reproducao.duracaoMs * FRACAO_OUVIDA_COMPLETA
  }

  function enviar(reproducao, tipo, pulada) {
    if (!chrome.runtime?.id) return
    const evento = {
      idReproducao: reproducao.idReproducao,
      tipo,
      videoId: reproducao.videoId,
      titulo: reproducao.titulo,
      canal: reproducao.canal,
      urlCapa: reproducao.urlCapa,
      duracaoMs: reproducao.duracaoMs,
      msOuvidos: Math.round(reproducao.msOuvidos),
      iniciadoEmMs: reproducao.iniciadoEmMs,
      pulada: pulada ?? null,
      pausada: tipo === 'fim' ? null : !reproducao.tocando,
      posicaoMs: reproducao.ultimaPosicaoMs,
      amostradoEmMs: Date.now(),
    }
    chrome.runtime.sendMessage({ tipo: 'evento', evento }).catch(() => undefined)
    reproducao.enviada = true
    reproducao.ultimoEnvioMs = Date.now()
    reproducao.msNoUltimoEnvio = reproducao.msOuvidos
  }

  function encerrar(reproducao, repetiu) {
    if (reproducao.msOuvidos < MS_MINIMO_PARA_REGISTRAR) return
    enviar(reproducao, 'fim', !ouviuAteOFim(reproducao, repetiu))
  }

  function registrarPresenca(agora, situacao, titulo) {
    if (agora - ultimaPresenca < INTERVALO_PRESENCA_MS) return
    ultimaPresenca = agora
    chrome.storage.local
      .set({ [CHAVE_ABA]: { em: agora, situacao, titulo } })
      .catch(() => undefined)
  }

  function publicarAgora(reproducao, forcar) {
    if (!chrome.runtime?.id) return
    const agora = Date.now()
    const chave = reproducao ? `${reproducao.videoId}|${reproducao.tocando}` : 'parada'
    const intervalo = reproducao?.tocando ? INTERVALO_TEMPO_REAL_MS : INTERVALO_TEMPO_REAL_PARADO_MS
    if (!forcar && chave === ultimoAgora.chave && agora - ultimoAgora.em < intervalo) return
    ultimoAgora = { chave, em: agora }
    const estado = reproducao
      ? {
          videoId: reproducao.videoId,
          titulo: reproducao.titulo,
          canal: reproducao.canal,
          urlCapa: reproducao.urlCapa,
          duracaoMs: reproducao.duracaoMs,
          posicaoMs: reproducao.ultimaPosicaoMs,
          tocando: reproducao.tocando,
          lidoEmMs: agora,
        }
      : null
    chrome.runtime.sendMessage({ tipo: 'agora', estado }).catch(() => undefined)
  }

  function tick() {
    const agora = Date.now()
    const delta = Math.min(Math.max(0, agora - ultimoTick), DELTA_MAXIMO_MS)
    ultimoTick = agora
    const video = lerVideo()
    if (!video) {
      publicarAgora(null, false)
      return registrarPresenca(agora, 'parada', '')
    }
    if (emAnuncio()) return registrarPresenca(agora, 'anuncio', '')
    const musica = lerMusica(video)
    if (!musica) {
      publicarAgora(null, false)
      return registrarPresenca(agora, 'parada', '')
    }
    const tocando = estaTocando(video)
    registrarPresenca(agora, tocando ? 'tocando' : 'pausada', musica.titulo)

    if (atual && atual.videoId !== musica.videoId) {
      encerrar(atual, false)
      atual = null
    }
    if (atual && reiniciou(atual, video)) {
      encerrar(atual, true)
      atual = null
    }
    if (!atual) atual = novaReproducao(musica, video, agora)

    atual.titulo = musica.titulo
    atual.canal = musica.canal || atual.canal
    atual.urlCapa = musica.urlCapa ?? atual.urlCapa
    atual.duracaoMs = Math.max(atual.duracaoMs ?? 0, musica.duracaoMs ?? 0) || null
    const mudouEstado = atual.tocando !== tocando
    const posicaoMs = Math.round(posicaoSegundos(video) * 1000)
    const esperadaMs = atual.ultimaPosicaoMs + (atual.tocando ? delta : 0)
    const saltou = atual.enviada && Math.abs(posicaoMs - esperadaMs) > SALTO_MINIMO_MS
    atual.tocando = tocando
    if (tocando) atual.msOuvidos += delta
    atual.ultimaPosicaoMs = posicaoMs
    if (terminouDeTocar(video)) atual.terminou = true
    publicarAgora(atual, mudouEstado || saltou)

    if (atual.msOuvidos < MS_MINIMO_PARA_REGISTRAR) return
    if (!atual.enviada) return enviar(atual, 'inicio')
    if (mudouEstado || saltou) return enviar(atual, 'progresso')
    if (
      tocando &&
      agora - atual.ultimoEnvioMs >= INTERVALO_PROGRESSO_MS &&
      atual.msOuvidos !== atual.msNoUltimoEnvio
    )
      enviar(atual, 'progresso')
  }

  window.addEventListener('pagehide', () => {
    if (!atual || atual.msOuvidos < MS_MINIMO_PARA_REGISTRAR) return
    atual.tocando = false
    enviar(atual, 'progresso')
  })

  const temporizador = setInterval(() => {
    if (!chrome.runtime?.id) {
      clearInterval(temporizador)
      return
    }
    tick()
  }, INTERVALO_MS)
})()
