const Applet = imports.ui.applet
const PopupMenu = imports.ui.popupMenu
const Settings = imports.ui.settings
const Tweener = imports.ui.tweener
const Clutter = imports.gi.Clutter
const Gio = imports.gi.Gio
const GLib = imports.gi.GLib
const St = imports.gi.St

const SERVICO = 'com.cirqueirax.LetraPainel'
const CAMINHO = '/com/cirqueirax/LetraPainel'
const TEMPO_LIMITE_MS = 3000
const PASSO_SINCRONIA_MS = 500
const INTERVALO_PINTURA_MS = 50
const INTERVALO_ANIMACAO_MS = 90
const INTERVALO_CONTAGEM_MS = 250
const LARGURAS = { compacta: 190, normal: 250, larga: 300 }
const MINIMO_PROXIMA_PX = 40
const ESPACO_PX = 6
const MARGEM_PX = 8
const LARGURA_ESPERA_PX = 55
const ALTURA_MINIMA_DUAS_LINHAS = 32
const VERDE = '#3ecf8e'
const VERDE_PAUSADO = '#5e8f77'
const BRANCO = '#ffffff'
const CINZA = '#8d8ca2'
const SECUNDARIO = '#a9a8bd'
const INICIO_INVISIVEL = '\u200b'

const CHAVES = [
  'pronunciaIngles',
  'tipoPronuncia',
  'proximaLinha',
  'pintarLinha',
  'iconeEsquerda',
  'larguraBarra',
  'mostrarIdioma',
  'contagemIntro',
  'antecipacaoMs',
  'esconderPausado',
  'semLetra',
  'player',
  'tooltip',
]

const NOMES_IDIOMA = { en: 'EN', pt: 'PT', misto: 'EN/PT' }
const ERROS = { token: 'token recusado', rede: 'sem conexão', servidor: 'erro no servidor' }

const MENU_PRONUNCIA = [
  ['desligada', 'Desligada'],
  ['lugar', 'No lugar da letra'],
  ['embaixo', 'Embaixo da letra'],
]
const MENU_TIPO = [
  ['simples', 'Simples'],
  ['clara', 'Clara'],
  ['falaNatural', 'Fala natural'],
]
const MENU_ICONE = [
  ['player', 'Player'],
  ['equalizador', 'Equalizador'],
  ['nenhum', 'Nenhum'],
]
const MENU_LARGURA = [
  ['compacta', 'Compacta'],
  ['normal', 'Normal'],
  ['larga', 'Larga'],
]

function escapar(texto) {
  return GLib.markup_escape_text(texto, -1)
}

function colorir(texto, cor) {
  return texto ? `<span foreground="${cor}">${escapar(texto)}</span>` : ''
}

function corteDaPintura(texto, fracao) {
  if (fracao <= 0) {
    return 0
  }
  const espaco = texto.indexOf(' ', Math.round(Math.min(1, fracao) * texto.length))
  return espaco < 0 ? texto.length : espaco
}

function formatarContagem(milissegundos) {
  const segundos = Math.floor(milissegundos / 1000)
  const resto = segundos % 60
  return `${Math.floor(segundos / 60)}:${resto < 10 ? '0' : ''}${resto}`
}

class LetraPainelApplet extends Applet.Applet {
  constructor(metadata, orientacao, alturaPainel, instancia) {
    super(orientacao, alturaPainel, instancia)
    this.pasta = metadata.path
    this.estado = null
    this.relogios = {}
    this.fase = 0
    this.corte = -1
    this.chaveDaLinha = ''
    this.setAllowedLayout(Applet.AllowedLayout.HORIZONTAL)
    this.preferencias = new Settings.AppletSettings(this, metadata.uuid, instancia)
    CHAVES.forEach((chave) => {
      this.preferencias.bind(chave, chave, () => this.enviarPreferencia(chave, this[chave]))
    })
    this.montarBarra()
    this.montarMenu(orientacao)
    this.actor.connect('scroll-event', (ator, evento) => this.rolar(evento))
    this.sinal = Gio.DBus.session.signal_subscribe(
      SERVICO,
      SERVICO,
      'Mudou',
      CAMINHO,
      null,
      Gio.DBusSignalFlags.NONE,
      (conexao, remetente, caminho, interfaceDoSinal, nome, parametros) => {
        this.receber(parametros.deep_unpack()[0])
      },
    )
    this.marcarParado()
    this.vigia = Gio.bus_watch_name(
      Gio.BusType.SESSION,
      SERVICO,
      Gio.BusNameWatcherFlags.NONE,
      () => this.chamar('Obter', null, (resposta) => this.receber(resposta[0])),
      () => this.marcarParado(),
    )
  }

  montarBarra() {
    this.caixa = new St.BoxLayout({ style_class: 'cxl-caixa' })
    this.caixa.clip_to_allocation = true
    this.icone = new St.Icon({ icon_type: St.IconType.FULLCOLOR })
    this.equalizador = this.criarDesenho(10, 11, (area) => this.desenharEqualizador(area))
    this.coluna = new St.BoxLayout({ vertical: true })
    this.principal = new St.Label({ style_class: 'cxl-principal' })
    this.embaixo = new St.Label({ style_class: 'cxl-embaixo' })
    this.coluna.add(this.principal)
    this.coluna.add(this.embaixo)
    this.pontos = this.criarDesenho(16, 5, (area) => this.desenharPontos(area))
    this.idioma = new St.Label({ style_class: 'cxl-idioma' })
    this.contagem = new St.Label({ style_class: 'cxl-contagem' })
    this.semLetraEtiqueta = new St.Label({ style_class: 'cxl-semletra' })
    this.espera = new St.Bin({ style_class: 'cxl-espera', x_align: St.Align.START })
    this.esperaCheia = new St.Widget({ style_class: 'cxl-espera-on' })
    this.espera.set_child(this.esperaCheia)
    this.separador = new St.Label({ style_class: 'cxl-separador', text: '›' })
    this.proxima = new St.Label({ style_class: 'cxl-proxima' })
    const centralizado = { y_align: St.Align.MIDDLE, y_fill: false }
    this.pecas = [
      this.icone,
      this.equalizador,
      this.coluna,
      this.pontos,
      this.idioma,
      this.contagem,
      this.semLetraEtiqueta,
      this.espera,
      this.separador,
      this.proxima,
    ]
    this.pecas.forEach((peca) => this.caixa.add(peca, centralizado))
    this.actor.add(this.caixa, centralizado)
  }

  criarDesenho(largura, altura, desenhar) {
    const area = new St.DrawingArea()
    area.set_width(largura * global.ui_scale)
    area.set_height(altura * global.ui_scale)
    area.connect('repaint', desenhar)
    return area
  }

  desenharEqualizador(area) {
    const contexto = area.get_context()
    const [, altura] = area.get_surface_size()
    const escala = global.ui_scale
    contexto.setSourceRGBA(0.24, 0.81, 0.56, 1)
    for (let indice = 0; indice < 3; indice += 1) {
      const onda = Math.abs(Math.sin(this.fase * 0.35 + indice * 1.05))
      const barra = (2 + 9 * onda) * escala
      contexto.rectangle(indice * 4 * escala, altura - barra, 2 * escala, barra)
    }
    contexto.fill()
    contexto.$dispose()
  }

  desenharPontos(area) {
    const contexto = area.get_context()
    const [, altura] = area.get_surface_size()
    const escala = global.ui_scale
    for (let indice = 0; indice < 3; indice += 1) {
      const momento = ((this.fase * INTERVALO_ANIMACAO_MS) / 1000 - indice * 0.2 + 1) % 1
      contexto.setSourceRGBA(0.94, 0.64, 0.36, 0.25 + 0.75 * Math.sin(Math.PI * momento))
      contexto.arc((1.75 + indice * 6) * escala, altura / 2, 1.75 * escala, 0, 2 * Math.PI)
      contexto.fill()
    }
    contexto.$dispose()
  }

  ligarRelogio(nome, ativo, intervalo, acao) {
    if (ativo && !this.relogios[nome]) {
      this.relogios[nome] = GLib.timeout_add(GLib.PRIORITY_DEFAULT, intervalo, () => {
        acao()
        return GLib.SOURCE_CONTINUE
      })
    }
    if (!ativo && this.relogios[nome]) {
      GLib.source_remove(this.relogios[nome])
      delete this.relogios[nome]
    }
  }

  receber(texto) {
    this.estado = JSON.parse(texto)
    this.espelharPreferencias(this.estado.opcoes)
    this.redesenhar()
  }

  espelharPreferencias(opcoes) {
    CHAVES.forEach((chave) => {
      if (this[chave] !== opcoes[chave]) {
        this.preferencias.setValue(chave, opcoes[chave])
      }
    })
  }

  alturaDoPainel() {
    return Math.round(this._panelHeight / global.ui_scale)
  }

  posicaoAlvo() {
    const estado = this.estado
    const corrida = estado.tocando ? Math.max(0, Date.now() - estado.posicaoLidaEm * 1000) : 0
    return estado.posicaoMs + corrida + estado.opcoes.antecipacaoMs + estado.ajusteMs
  }

  redesenhar() {
    const estado = this.estado
    if (!estado) {
      return
    }
    const opcoes = estado.opcoes
    const pausado = estado.estado === 'pausado'
    const nada = estado.estado === 'nada'
    const escondido =
      (pausado && opcoes.esconderPausado) || (estado.estado === 'semLetra' && opcoes.semLetra === 'nada')
    this.caixa.visible = !escondido
    this.pecas.forEach((peca) => {
      peca.visible = false
    })
    this.embaixo.visible = false
    this.corte = -1
    this.mostrarIcone(estado)
    this.mostrarConteudo(estado)
    this.distribuir(nada)
    const animar = estado.tocando && !escondido && (this.equalizador.visible || this.pontos.visible)
    const pintar = estado.tocando && !escondido && (estado.estado === 'linha' || estado.estado === 'instrumental')
    this.ligarRelogio('animacao', animar, INTERVALO_ANIMACAO_MS, () => {
      this.fase += 1
      this.equalizador.queue_repaint()
      this.pontos.queue_repaint()
    })
    this.ligarRelogio('pintura', pintar, INTERVALO_PINTURA_MS, () => this.pintar())
    this.ligarRelogio('contagem', estado.estado === 'intro' && estado.tocando, INTERVALO_CONTAGEM_MS, () =>
      this.atualizarContagem(),
    )
    this.set_applet_tooltip(estado.dica || estado.status)
    this.desenharMenu(estado)
  }

  mostrarIcone(estado) {
    const escolha = estado.opcoes.iconeEsquerda
    if (estado.estado === 'nada' || estado.estado === 'buscando' || estado.estado === 'erro') {
      this.definirIcone('cinza')
      return
    }
    if (escolha === 'nenhum') {
      return
    }
    if (estado.estado === 'pausado') {
      this.definirIcone('pausa')
      return
    }
    if (escolha === 'equalizador') {
      this.equalizador.visible = true
      return
    }
    this.definirIcone(estado.player)
  }

  definirIcone(nome) {
    const arquivo = Gio.File.new_for_path(`${this.pasta}/icones/${nome}.svg`)
    this.icone.set_gicon(new Gio.FileIcon({ file: arquivo }))
    this.icone.set_icon_size(Math.max(12, Math.round(this.alturaDoPainel() * 0.42)))
    this.icone.visible = true
  }

  escrever(rotulo, classe, marcado, tamanho) {
    rotulo.set_style_class_name(classe)
    rotulo.set_style(`font-size: ${tamanho}px;`)
    rotulo.clutter_text.set_markup(marcado)
    rotulo.visible = true
  }

  tamanhos() {
    const altura = this.alturaDoPainel()
    return {
      principal: Math.max(10, Math.round(altura * 0.28)),
      dupla: Math.max(10, Math.round(altura * 0.25)),
      menor: Math.max(9, Math.round(altura * 0.22)),
    }
  }

  mostrarTitulo(estado) {
    const artista = estado.artista ? colorir(` — ${estado.artista}`, SECUNDARIO) : ''
    const marcado = `${escapar(estado.titulo)}<span weight="normal">${artista}</span>`
    this.coluna.visible = true
    this.escrever(this.principal, 'cxl-titulo', marcado, this.tamanhos().principal)
  }

  mostrarConteudo(estado) {
    const opcoes = estado.opcoes
    if (estado.estado === 'nada') {
      return
    }
    if (estado.estado === 'erro') {
      this.coluna.visible = true
      this.escrever(this.principal, 'cxl-erro', escapar(ERROS[estado.erro]), this.tamanhos().principal)
      return
    }
    if (estado.estado === 'buscando') {
      this.coluna.visible = true
      this.escrever(this.principal, 'cxl-titulo', escapar(estado.titulo), this.tamanhos().principal)
      this.pontos.visible = true
      return
    }
    if (estado.linha) {
      this.mostrarLinha(estado)
      return
    }
    if (estado.estado === 'instrumental' || (estado.estado === 'pausado' && estado.trecho)) {
      this.mostrarInstrumental(estado)
      return
    }
    this.mostrarTitulo(estado)
    if (estado.estado === 'semLetra' || (estado.estado === 'pausado' && estado.rotuloSemLetra)) {
      this.semLetraEtiqueta.set_text(estado.rotuloSemLetra)
      this.semLetraEtiqueta.visible = true
    }
    if (estado.estado !== 'intro') {
      return
    }
    const nome = NOMES_IDIOMA[estado.idiomaMusica]
    this.idioma.set_text(nome || '')
    this.idioma.visible = Boolean(opcoes.mostrarIdioma && nome)
    this.atualizarContagem()
  }

  atualizarContagem() {
    const falta = this.estado.inicioPrimeiraLinhaMs - this.posicaoAlvo()
    const visivel = this.estado.opcoes.contagemIntro && falta >= 1000
    const mudou = visivel !== this.contagem.visible
    this.contagem.set_text(visivel ? formatarContagem(falta) : '')
    this.contagem.visible = visivel
    if (mudou) {
      this.distribuir(false)
    }
  }

  emDuasLinhas(estado) {
    return Boolean(estado.linha.embaixo) && this.alturaDoPainel() >= ALTURA_MINIMA_DUAS_LINHAS
  }

  textoPintado(estado) {
    const linha = estado.linha
    const substituir = linha.embaixo && !this.emDuasLinhas(estado)
    return substituir ? linha.embaixo : linha.principal
  }

  marcarPintura(estado) {
    const texto = this.textoPintado(estado)
    const pausado = estado.estado === 'pausado'
    const fracao = (this.posicaoAlvo() - estado.linha.inicioMs) / Math.max(1, estado.linha.fimMs - estado.linha.inicioMs)
    const corte = estado.opcoes.pintarLinha ? corteDaPintura(texto, fracao) : 0
    if (corte === this.corte) {
      return null
    }
    this.corte = corte
    return (
      INICIO_INVISIVEL +
      colorir(texto.slice(0, corte), pausado ? VERDE_PAUSADO : VERDE) +
      colorir(texto.slice(corte), pausado ? CINZA : BRANCO)
    )
  }

  mostrarLinha(estado) {
    const duas = this.emDuasLinhas(estado)
    const tamanhos = this.tamanhos()
    this.coluna.visible = true
    this.escrever(this.principal, 'cxl-principal', this.marcarPintura(estado), duas ? tamanhos.dupla : tamanhos.principal)
    if (duas) {
      this.escrever(this.embaixo, 'cxl-embaixo', escapar(estado.linha.embaixo), tamanhos.menor)
    }
    if (estado.proxima && estado.opcoes.proximaLinha) {
      this.mostrarProxima(estado.proxima.texto, 'cxl-proxima')
    }
    const chave = `${estado.musica}|${estado.linha.indice}`
    if (chave === this.chaveDaLinha) {
      return
    }
    this.chaveDaLinha = chave
    Tweener.removeTweens(this.coluna)
    this.coluna.opacity = 0
    Tweener.addTween(this.coluna, { opacity: 255, time: 0.15, transition: 'linear' })
  }

  mostrarProxima(texto, classe) {
    this.separador.set_style(`font-size: ${this.tamanhos().principal - 1}px;`)
    this.separador.visible = true
    this.escrever(this.proxima, classe, escapar(texto), this.tamanhos().menor)
  }

  mostrarInstrumental(estado) {
    this.espera.visible = true
    this.encherEspera()
    if (estado.proxima && estado.opcoes.proximaLinha) {
      this.mostrarProxima(estado.proxima.texto, 'cxl-destaque')
      return
    }
    this.coluna.visible = true
    this.escrever(
      this.principal,
      'cxl-destaque',
      '<span letter_spacing="3000">♪ ♪ ♪</span>',
      this.tamanhos().principal,
    )
  }

  encherEspera() {
    const trecho = this.estado.trecho
    if (!trecho) {
      return
    }
    const fracao = (this.posicaoAlvo() - trecho.inicioMs) / Math.max(1, trecho.fimMs - trecho.inicioMs)
    const largura = LARGURA_ESPERA_PX * global.ui_scale * Math.max(0, Math.min(1, fracao))
    this.esperaCheia.set_width(Math.round(largura))
  }

  pintar() {
    if (this.estado.estado === 'instrumental') {
      this.encherEspera()
      return
    }
    const marcado = this.marcarPintura(this.estado)
    if (marcado !== null) {
      this.principal.clutter_text.set_markup(marcado)
    }
  }

  larguraNatural(peca) {
    peca.set_width(-1)
    return Math.ceil(peca.get_preferred_width(-1)[1])
  }

  distribuir(livre) {
    const escala = global.ui_scale
    if (livre) {
      this.caixa.set_width(-1)
      return
    }
    const total = LARGURAS[this.estado.opcoes.larguraBarra] * escala
    this.caixa.set_width(total)
    const flexiveis = [this.coluna, this.separador, this.proxima]
    const fixas = this.pecas.filter((peca) => peca.visible && !flexiveis.includes(peca))
    const ocupado = fixas.reduce((soma, peca) => soma + peca.get_preferred_width(-1)[1] + ESPACO_PX * escala, 0)
    let sobra = total - ocupado - MARGEM_PX * escala
    if (this.coluna.visible) {
      this.principal.set_width(-1)
      this.embaixo.set_width(-1)
      const largura = Math.max(0, Math.min(this.larguraNatural(this.coluna), sobra))
      this.coluna.set_width(largura)
      sobra -= largura + ESPACO_PX * escala
    }
    if (!this.proxima.visible) {
      return
    }
    sobra -= this.separador.get_preferred_width(-1)[1] + ESPACO_PX * escala
    if (sobra < MINIMO_PROXIMA_PX * escala) {
      this.separador.visible = false
      this.proxima.visible = false
      return
    }
    this.proxima.set_width(Math.min(this.larguraNatural(this.proxima), sobra))
  }

  montarMenu(orientacao) {
    this.gerenciadorMenu = new PopupMenu.PopupMenuManager(this)
    this.menu = new Applet.AppletPopupMenu(this, orientacao)
    this.gerenciadorMenu.addMenu(this.menu)
    this.menuMusica = this.adicionarTexto(this.menu, '')
    this.menuStatus = this.adicionarTexto(this.menu, '')
    this.separar()
    this.adicionarTexto(this.menu, 'Pronúncia nas músicas em inglês')
    this.itensPronuncia = this.adicionarEscolhas(this.menu, 'pronunciaIngles', MENU_PRONUNCIA)
    this.separar()
    this.adicionarTexto(this.menu, 'Tipo de pronúncia')
    this.itensTipo = this.adicionarEscolhas(this.menu, 'tipoPronuncia', MENU_TIPO)
    this.separar()
    this.chaveProxima = this.adicionarChave('proximaLinha', 'Próxima linha')
    this.chavePintar = this.adicionarChave('pintarLinha', 'Pintar a linha')
    const aparencia = new PopupMenu.PopupSubMenuMenuItem('Aparência')
    this.menu.addMenuItem(aparencia)
    this.adicionarTexto(aparencia.menu, 'Ícone à esquerda')
    this.itensIcone = this.adicionarEscolhas(aparencia.menu, 'iconeEsquerda', MENU_ICONE)
    this.adicionarTexto(aparencia.menu, 'Largura')
    this.itensLargura = this.adicionarEscolhas(aparencia.menu, 'larguraBarra', MENU_LARGURA)
    this.separar()
    this.menuSincronia = this.adicionarTexto(this.menu, 'Sincronia')
    this.adicionarSincronia()
    this.separar()
    this.menu.addAction('Traduzir esta música', () => this.chamar('Traduzir'))
    this.menu.addAction('Recarregar letra', () => this.chamar('RecarregarLetra'))
    this.menu.addAction('Configurações…', () => this.configureApplet())
  }

  separar() {
    this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem())
  }

  adicionarTexto(menu, texto) {
    const item = new PopupMenu.PopupMenuItem(texto, { reactive: false })
    menu.addMenuItem(item)
    return item
  }

  adicionarEscolhas(menu, chave, opcoes) {
    return opcoes.map(([valor, rotulo]) => {
      const item = new PopupMenu.PopupMenuItem(rotulo)
      item.connect('activate', () => this.enviarPreferencia(chave, valor))
      menu.addMenuItem(item)
      return [valor, item]
    })
  }

  adicionarChave(chave, rotulo) {
    const item = new PopupMenu.PopupSwitchMenuItem(rotulo, true)
    item.connect('toggled', (origem, ligado) => this.enviarPreferencia(chave, ligado))
    this.menu.addMenuItem(item)
    return item
  }

  adicionarSincronia() {
    const secao = new PopupMenu.PopupMenuSection()
    const linha = new St.BoxLayout({ style_class: 'cxl-sincronia' })
    const botao = (texto, acao) => {
      const criado = new St.Button({ style_class: 'cxl-botao', label: texto, reactive: true, track_hover: true })
      criado.connect('clicked', acao)
      linha.add(criado)
    }
    botao('−0,5 s', () => this.ajustarSincronia(-PASSO_SINCRONIA_MS))
    botao('Zerar', () => this.chamar('ZerarSincronia'))
    botao('+0,5 s', () => this.ajustarSincronia(PASSO_SINCRONIA_MS))
    secao.actor.add_actor(linha)
    this.menu.addMenuItem(secao)
  }

  marcar(itens, escolhido) {
    itens.forEach(([valor, item]) => item.setShowDot(valor === escolhido))
  }

  desenharMenu(estado) {
    const opcoes = estado.opcoes
    this.menuMusica.label.set_text(estado.musica || 'Nada tocando')
    this.menuStatus.label.set_text(estado.status)
    this.marcar(this.itensPronuncia, opcoes.pronunciaIngles)
    this.marcar(this.itensTipo, opcoes.tipoPronuncia)
    this.marcar(this.itensIcone, opcoes.iconeEsquerda)
    this.marcar(this.itensLargura, opcoes.larguraBarra)
    this.chaveProxima.setToggleState(opcoes.proximaLinha)
    this.chavePintar.setToggleState(opcoes.pintarLinha)
    const segundos = (estado.ajusteMs / 1000).toFixed(1).replace('.', ',')
    this.menuSincronia.label.set_text(`Sincronia: ${estado.ajusteMs > 0 ? '+' : ''}${segundos} s`)
  }

  ajustarSincronia(milissegundos) {
    this.chamar('AjustarSincronia', new GLib.Variant('(i)', [milissegundos]))
  }

  rolar(evento) {
    const direcao = evento.get_scroll_direction()
    if (direcao === Clutter.ScrollDirection.UP) {
      this.ajustarSincronia(PASSO_SINCRONIA_MS)
    }
    if (direcao === Clutter.ScrollDirection.DOWN) {
      this.ajustarSincronia(-PASSO_SINCRONIA_MS)
    }
    return Clutter.EVENT_STOP
  }

  enviarPreferencia(chave, valor) {
    const normalizado = typeof valor === 'number' ? Math.round(valor) : valor
    if (!this.estado || this.estado.opcoes[chave] === normalizado) {
      return
    }
    this.chamar('DefinirPreferencia', new GLib.Variant('(ss)', [chave, JSON.stringify(normalizado)]))
  }

  chamar(metodo, parametros, aoResponder) {
    Gio.DBus.session.call(
      SERVICO,
      CAMINHO,
      SERVICO,
      metodo,
      parametros || null,
      null,
      Gio.DBusCallFlags.NONE,
      TEMPO_LIMITE_MS,
      null,
      (conexao, resultado) => {
        try {
          const resposta = conexao.call_finish(resultado).deep_unpack()
          if (aoResponder) {
            aoResponder(resposta)
          }
        } catch (erro) {
          global.logWarning(`letra-painel: ${erro.message}`)
        }
      },
    )
  }

  pararRelogios() {
    Object.keys(this.relogios).forEach((nome) => this.ligarRelogio(nome, false))
  }

  marcarParado() {
    this.estado = null
    this.pararRelogios()
    this.pecas.forEach((peca) => {
      peca.visible = false
    })
    this.embaixo.visible = false
    this.caixa.visible = true
    this.definirIcone('cinza')
    this.coluna.visible = true
    this.coluna.set_width(-1)
    this.caixa.set_width(-1)
    this.escrever(this.principal, 'cxl-erro', 'serviço parado', this.tamanhos().principal)
    this.set_applet_tooltip('systemctl --user restart cirqueirax-letra-painel')
    this.menuMusica.label.set_text('Serviço parado')
    this.menuStatus.label.set_text('systemctl --user restart cirqueirax-letra-painel')
  }

  on_applet_clicked() {
    this.menu.toggle()
  }

  on_applet_middle_clicked() {
    this.chamar('Controlar', new GLib.Variant('(s)', ['PlayPause']))
  }

  on_panel_height_changed() {
    this.redesenhar()
  }

  on_applet_removed_from_panel() {
    this.pararRelogios()
    Gio.DBus.session.signal_unsubscribe(this.sinal)
    Gio.bus_unwatch_name(this.vigia)
    this.preferencias.finalize()
  }
}

function main(metadata, orientacao, alturaPainel, instancia) {
  return new LetraPainelApplet(metadata, orientacao, alturaPainel, instancia)
}
