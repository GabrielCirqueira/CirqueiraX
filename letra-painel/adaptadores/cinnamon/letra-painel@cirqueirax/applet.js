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
const INTERVALO_EQUALIZADOR_MS = 90
const LARGURA_EQUALIZADOR = 18
const ALTURA_EQUALIZADOR = 16
const VELOCIDADES_BARRAS = [1.3, 2.1, 1.7, 2.6]

const CORES = {
  spotify: [0.12, 0.84, 0.38],
  youtube: [1, 0.2, 0.3],
  outro: [0, 0.73, 0.61],
}

const CHAVES_DO_SERVICO = [
  'mostrar',
  'modoPronuncia',
  'outrosIdiomas',
  'intervaloAlternar',
  'tamanhoFonte',
  'textoLongo',
  'velocidadeLetreiro',
  'tooltip',
  'antecipacaoMs',
  'esconderPausado',
  'semLetra',
  'player',
]

const CHAVES_DA_APARENCIA = ['larguraPx', 'mostrarCapa', 'equalizador', 'animacao', 'progresso', 'fundo']

const OPCOES_MOSTRAR = [
  ['letra', 'Letra'],
  ['pronuncia', 'Pronúncia'],
  ['traducao', 'Tradução'],
  ['letraEPronuncia', 'Letra + pron.'],
]

const OPCOES_PRONUNCIA = [
  ['simples', 'Simples'],
  ['clara', 'Clara'],
  ['natural', 'Fala natural'],
]

function formatarTempo(milissegundos) {
  const segundos = Math.max(0, Math.floor(milissegundos / 1000))
  const resto = segundos % 60
  return `${Math.floor(segundos / 60)}:${resto < 10 ? '0' : ''}${resto}`
}

function rotulo(classe, texto) {
  return new St.Label({ style_class: classe, text: texto || '' })
}

class LetraPainelApplet extends Applet.Applet {
  constructor(metadata, orientacao, alturaPainel, instancia) {
    super(orientacao, alturaPainel, instancia)
    this.pasta = metadata.path
    this.estado = null
    this.fase = 0
    this.relogioEqualizador = 0
    this.relogioMenu = 0
    this.linhaMostrada = ''
    this.setAllowedLayout(Applet.AllowedLayout.HORIZONTAL)
    this.preferencias = new Settings.AppletSettings(this, metadata.uuid, instancia)
    CHAVES_DO_SERVICO.forEach((chave) => {
      this.preferencias.bind(chave, chave, () => this.enviarPreferencia(chave, this[chave]))
    })
    CHAVES_DA_APARENCIA.forEach((chave) => {
      this.preferencias.bind(chave, chave, () => this.redesenhar())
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
      () => this.atualizar(),
      () => this.marcarParado(),
    )
  }

  montarBarra() {
    this.pilula = new St.BoxLayout({ style_class: 'letra-pilula' })
    this.icone = new St.Icon({ icon_type: St.IconType.FULLCOLOR })
    this.barras = new St.DrawingArea()
    this.barras.set_width(LARGURA_EQUALIZADOR * global.ui_scale)
    this.barras.set_height(ALTURA_EQUALIZADOR * global.ui_scale)
    this.barras.connect('repaint', (area) => this.desenharEqualizador(area))
    this.textos = new St.BoxLayout({ vertical: true })
    this.principal = rotulo('letra-principal')
    this.secundaria = rotulo('letra-secundaria')
    this.trilho = new St.Bin({ style_class: 'letra-trilho', x_align: St.Align.START })
    this.preenchimento = new St.Widget({ style_class: 'letra-preenchimento' })
    this.trilho.set_child(this.preenchimento)
    this.textos.add(this.principal)
    this.textos.add(this.secundaria)
    this.textos.add(this.trilho)
    const centralizado = { y_align: St.Align.MIDDLE, y_fill: false }
    this.pilula.add(this.icone, centralizado)
    this.pilula.add(this.barras, centralizado)
    this.pilula.add(this.textos, centralizado)
    this.actor.add(this.pilula, centralizado)
  }

  montarMenu(orientacao) {
    this.gerenciadorMenu = new PopupMenu.PopupMenuManager(this)
    this.menu = new Applet.AppletPopupMenu(this, orientacao)
    this.gerenciadorMenu.addMenu(this.menu)
    const secao = new PopupMenu.PopupMenuSection()
    const conteudo = new St.BoxLayout({ vertical: true, style_class: 'letra-menu' })
    conteudo.add(this.criarCartao())
    conteudo.add(this.criarTempo())
    conteudo.add(this.criarControles(), { x_fill: false, x_align: St.Align.MIDDLE })
    conteudo.add(this.criarLinhas())
    this.botoesMostrar = this.criarEscolhas(conteudo, 'Mostrar na barra', 'mostrar', OPCOES_MOSTRAR)
    this.botoesPronuncia = this.criarEscolhas(conteudo, 'Pronúncia', 'modoPronuncia', OPCOES_PRONUNCIA)
    this.criarSincronia(conteudo)
    secao.actor.add_actor(conteudo)
    this.menu.addMenuItem(secao)
    this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem())
    this.menu.addAction('Traduzir esta música', () => this.chamar('Traduzir'))
    this.menu.addAction('Buscar a letra de novo', () => this.chamar('RecarregarLetra'))
    this.menu.addAction('Configurações…', () => this.configureApplet())
    this.menu.connect('open-state-changed', (menu, aberto) => this.acompanharMenu(aberto))
  }

  criarCartao() {
    const cartao = new St.BoxLayout({ style_class: 'letra-cartao' })
    this.capaGrande = new St.Icon({ icon_type: St.IconType.FULLCOLOR, icon_size: 64 })
    const textos = new St.BoxLayout({ vertical: true })
    this.menuTitulo = rotulo('letra-titulo')
    this.menuArtista = rotulo('')
    this.menuStatus = rotulo('letra-apagado')
    textos.add(this.menuTitulo)
    textos.add(this.menuArtista)
    textos.add(this.menuStatus)
    cartao.add(this.capaGrande)
    cartao.add(textos, { y_align: St.Align.MIDDLE, y_fill: false })
    return cartao
  }

  criarTempo() {
    const linha = new St.BoxLayout({ style_class: 'letra-tempo' })
    this.menuPosicao = rotulo('letra-apagado', '0:00')
    this.menuDuracao = rotulo('letra-apagado', '0:00')
    const trilho = new St.Bin({ style_class: 'letra-trilho-menu', x_align: St.Align.START })
    this.menuPreenchimento = new St.Widget({ style_class: 'letra-preenchimento-menu' })
    trilho.set_child(this.menuPreenchimento)
    const centralizado = { y_align: St.Align.MIDDLE, y_fill: false }
    linha.add(this.menuPosicao, centralizado)
    linha.add(trilho, centralizado)
    linha.add(this.menuDuracao, centralizado)
    return linha
  }

  criarBotaoDeControle(icone, acao) {
    const botao = new St.Button({ style_class: 'letra-controle', reactive: true, track_hover: true })
    const imagem = new St.Icon({ icon_name: icone, icon_type: St.IconType.SYMBOLIC, icon_size: 22 })
    botao.set_child(imagem)
    botao.connect('clicked', () => this.controlar(acao))
    return [botao, imagem]
  }

  criarControles() {
    const linha = new St.BoxLayout({ style_class: 'letra-controles' })
    const [anterior] = this.criarBotaoDeControle('media-skip-backward-symbolic', 'Previous')
    const [tocar, imagemTocar] = this.criarBotaoDeControle('media-playback-start-symbolic', 'PlayPause')
    const [proxima] = this.criarBotaoDeControle('media-skip-forward-symbolic', 'Next')
    this.imagemTocar = imagemTocar
    linha.add(anterior)
    linha.add(tocar)
    linha.add(proxima)
    return linha
  }

  criarLinhas() {
    const caixa = new St.BoxLayout({ vertical: true, style_class: 'letra-linhas' })
    this.menuLinhaAtual = rotulo('letra-linha-atual')
    this.menuProximas = [rotulo('letra-apagado'), rotulo('letra-apagado')]
    caixa.add(this.menuLinhaAtual)
    this.menuProximas.forEach((linha) => caixa.add(linha))
    return caixa
  }

  criarBotaoDeOpcao(texto, acao) {
    const botao = new St.Button({ style_class: 'letra-opcao', label: texto, reactive: true, track_hover: true })
    botao.connect('clicked', acao)
    return botao
  }

  criarEscolhas(conteudo, titulo, chave, opcoes) {
    conteudo.add(rotulo('letra-apagado', titulo))
    const linha = new St.BoxLayout({ style_class: 'letra-opcoes' })
    conteudo.add(linha)
    return opcoes.map(([valor, texto]) => {
      const botao = this.criarBotaoDeOpcao(texto, () => this.enviarPreferencia(chave, valor))
      linha.add(botao)
      return [valor, botao]
    })
  }

  criarSincronia(conteudo) {
    this.menuSincronia = rotulo('letra-apagado', 'Sincronia desta música')
    conteudo.add(this.menuSincronia)
    const linha = new St.BoxLayout({ style_class: 'letra-opcoes' })
    linha.add(this.criarBotaoDeOpcao('Atrasar 0,5 s', () => this.ajustarSincronia(-PASSO_SINCRONIA_MS)))
    linha.add(this.criarBotaoDeOpcao('Adiantar 0,5 s', () => this.ajustarSincronia(PASSO_SINCRONIA_MS)))
    linha.add(this.criarBotaoDeOpcao('Zerar', () => this.chamar('ZerarSincronia')))
    conteudo.add(linha)
  }

  acompanharMenu(aberto) {
    if (this.relogioMenu) {
      GLib.source_remove(this.relogioMenu)
      this.relogioMenu = 0
    }
    if (!aberto) {
      return
    }
    this.atualizar()
    this.relogioMenu = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1000, () => {
      this.atualizar()
      return GLib.SOURCE_CONTINUE
    })
  }

  atualizar() {
    this.chamar('Obter', null, (resposta) => this.receber(resposta[0]))
  }

  controlar(acao) {
    this.chamar('Controlar', new GLib.Variant('(s)', [acao]))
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
    if (!this.estado || this.estado.preferencias[chave] === normalizado) {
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

  receber(texto) {
    this.estado = JSON.parse(texto)
    this.espelharPreferencias(this.estado.preferencias)
    this.redesenhar()
  }

  espelharPreferencias(preferencias) {
    CHAVES_DO_SERVICO.forEach((chave) => {
      if (this[chave] !== preferencias[chave]) {
        this.preferencias.setValue(chave, preferencias[chave])
      }
    })
  }

  redesenhar() {
    if (!this.estado) {
      return
    }
    this.desenharBarra(this.estado)
    this.desenharMenu(this.estado)
  }

  arquivoDoIcone(estado) {
    const caminho = this.mostrarCapa && estado.capa ? estado.capa : `${this.pasta}/icones/${estado.fonte}.svg`
    return new Gio.FileIcon({ file: Gio.File.new_for_path(caminho) })
  }

  desenharBarra(estado) {
    const compacto = !estado.principal || (estado.estado === 'pausado' && estado.preferencias.esconderPausado)
    const lado = Math.max(16, Math.min(28, Math.floor(this._panelHeight / global.ui_scale) - 10))
    this.icone.set_gicon(this.arquivoDoIcone(estado))
    this.icone.set_icon_size(lado)
    this.pilula.set_style_class_name(this.fundo && !compacto ? 'letra-pilula letra-pilula-fundo' : 'letra-pilula')
    this.textos.visible = !compacto
    this.barras.visible = !compacto && this.equalizador
    const ocupado = lado + (this.equalizador ? LARGURA_EQUALIZADOR + 8 : 0) + 30
    this.larguraTexto = Math.max(80, this.larguraPx - ocupado) * global.ui_scale
    this.textos.set_width(this.larguraTexto)
    this.aplicarFonte(estado.preferencias.tamanhoFonte)
    this.animarEqualizador(estado.tocando && !compacto && this.equalizador)
    this.mostrarLinha(estado)
    this.desenharProgresso(estado)
    this.set_applet_tooltip(estado.dica || estado.status)
  }

  aplicarFonte(tamanho) {
    this.principal.set_style(tamanho > 0 ? `font-size: ${tamanho}pt;` : null)
    this.secundaria.set_style(tamanho > 0 ? `font-size: ${Math.max(7, tamanho - 1.5)}pt;` : null)
  }

  mostrarLinha(estado) {
    const chave = `${estado.musica}|${estado.indiceLinha}|${estado.estado}`
    const escrever = () => {
      const atual = this.estado
      const quebrar = atual.preferencias.textoLongo === 'duasLinhas' && !atual.secundaria
      this.principal.clutter_text.single_line_mode = !quebrar
      this.principal.clutter_text.line_wrap = quebrar
      this.principal.set_text(atual.principal)
      this.secundaria.set_text(atual.secundaria)
      this.secundaria.visible = Boolean(atual.secundaria)
      this.secundaria.set_style_class_name(
        atual.aviso ? 'letra-secundaria letra-secundaria-aviso' : 'letra-secundaria',
      )
    }
    if (chave === this.linhaMostrada || !this.animacao) {
      this.linhaMostrada = chave
      escrever()
      return
    }
    this.linhaMostrada = chave
    Tweener.removeTweens(this.textos)
    Tweener.addTween(this.textos, {
      opacity: 0,
      translation_y: -6,
      time: 0.1,
      transition: 'easeInQuad',
      onComplete: () => {
        escrever()
        this.textos.translation_y = 6
        Tweener.addTween(this.textos, { opacity: 255, translation_y: 0, time: 0.18, transition: 'easeOutQuad' })
      },
    })
  }

  desenharProgresso(estado) {
    const visivel = this.progresso && estado.estado === 'tocando' && estado.linhaDuracaoMs > 0
    this.trilho.visible = visivel
    Tweener.removeTweens(this.preenchimento)
    if (!visivel) {
      return
    }
    const fracao = Math.min(1, estado.linhaDecorridoMs / estado.linhaDuracaoMs)
    this.preenchimento.set_width(Math.round(this.larguraTexto * fracao))
    if (!estado.tocando) {
      return
    }
    Tweener.addTween(this.preenchimento, {
      width: this.larguraTexto,
      time: Math.max(0, estado.linhaDuracaoMs - estado.linhaDecorridoMs) / 1000,
      transition: 'linear',
    })
  }

  animarEqualizador(ativo) {
    if (ativo && !this.relogioEqualizador) {
      this.relogioEqualizador = GLib.timeout_add(GLib.PRIORITY_DEFAULT, INTERVALO_EQUALIZADOR_MS, () => {
        this.fase += 0.3
        this.barras.queue_repaint()
        return GLib.SOURCE_CONTINUE
      })
    }
    if (!ativo && this.relogioEqualizador) {
      GLib.source_remove(this.relogioEqualizador)
      this.relogioEqualizador = 0
    }
    this.barras.queue_repaint()
  }

  desenharEqualizador(area) {
    const contexto = area.get_context()
    const [largura, altura] = area.get_surface_size()
    const [vermelho, verde, azul] = CORES[this.estado ? this.estado.fonte : 'outro']
    const passo = largura / VELOCIDADES_BARRAS.length
    contexto.setSourceRGBA(vermelho, verde, azul, 1)
    VELOCIDADES_BARRAS.forEach((velocidade, indice) => {
      const onda = Math.abs(Math.sin(this.fase * velocidade + indice * 1.7))
      const nivel = this.relogioEqualizador ? 0.2 + 0.8 * onda : 0.2
      const alturaDaBarra = Math.max(2, altura * nivel)
      contexto.rectangle(indice * passo, altura - alturaDaBarra, passo * 0.6, alturaDaBarra)
    })
    contexto.fill()
    contexto.$dispose()
  }

  desenharMenu(estado) {
    const preferencias = estado.preferencias
    this.capaGrande.set_gicon(this.arquivoDoIcone(estado))
    this.menuTitulo.set_text(estado.titulo || 'Nada tocando')
    this.menuArtista.set_text(estado.artista)
    this.menuStatus.set_text(estado.status)
    this.menuPosicao.set_text(formatarTempo(estado.posicaoMs))
    this.menuDuracao.set_text(formatarTempo(estado.duracaoMs))
    const fracao = estado.duracaoMs > 0 ? Math.min(1, estado.posicaoMs / estado.duracaoMs) : 0
    this.menuPreenchimento.set_width(Math.round(240 * global.ui_scale * fracao))
    this.imagemTocar.set_icon_name(estado.tocando ? 'media-playback-pause-symbolic' : 'media-playback-start-symbolic')
    this.menuLinhaAtual.set_text(estado.principal || '—')
    this.menuProximas.forEach((linha, indice) => linha.set_text(estado.proximas[indice] || ''))
    this.marcar(this.botoesMostrar, preferencias.mostrar)
    this.marcar(this.botoesPronuncia, preferencias.modoPronuncia)
    this.menuSincronia.set_text(this.rotuloSincronia(estado.ajusteMs))
  }

  marcar(botoes, escolhido) {
    botoes.forEach(([valor, botao]) => {
      if (valor === escolhido) {
        botao.add_style_pseudo_class('checked')
        return
      }
      botao.remove_style_pseudo_class('checked')
    })
  }

  rotuloSincronia(ajusteMs) {
    if (!ajusteMs) {
      return 'Sincronia desta música (role o mouse na barra)'
    }
    const segundos = (ajusteMs / 1000).toFixed(1).replace('.', ',')
    return `Sincronia desta música: ${ajusteMs > 0 ? '+' : ''}${segundos} s`
  }

  marcarParado() {
    this.estado = null
    this.animarEqualizador(false)
    Tweener.removeTweens(this.preenchimento)
    this.icone.set_gicon(new Gio.FileIcon({ file: Gio.File.new_for_path(`${this.pasta}/icones/outro.svg`) }))
    this.icone.set_icon_size(20)
    this.textos.visible = false
    this.barras.visible = false
    this.set_applet_tooltip('O serviço da letra não está rodando')
    this.menuTitulo.set_text('Serviço parado')
    this.menuStatus.set_text('systemctl --user restart cirqueirax-letra-painel')
  }

  on_applet_clicked() {
    this.menu.toggle()
  }

  on_applet_middle_clicked() {
    this.controlar('PlayPause')
  }

  on_panel_height_changed() {
    this.redesenhar()
  }

  on_applet_removed_from_panel() {
    this.animarEqualizador(false)
    this.acompanharMenu(false)
    Gio.DBus.session.signal_unsubscribe(this.sinal)
    Gio.bus_unwatch_name(this.vigia)
    this.preferencias.finalize()
  }
}

function main(metadata, orientacao, alturaPainel, instancia) {
  return new LetraPainelApplet(metadata, orientacao, alturaPainel, instancia)
}
