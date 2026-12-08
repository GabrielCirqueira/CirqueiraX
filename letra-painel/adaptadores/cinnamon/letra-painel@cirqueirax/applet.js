const Applet = imports.ui.applet
const PopupMenu = imports.ui.popupMenu
const Settings = imports.ui.settings
const Gio = imports.gi.Gio
const GLib = imports.gi.GLib

const SERVICO = 'com.cirqueirax.LetraPainel'
const CAMINHO = '/com/cirqueirax/LetraPainel'
const ICONE = 'audio-x-generic-symbolic'
const TEMPO_LIMITE_MS = 3000
const PASSO_SINCRONIA_MS = 500

const CHAVES = [
  'mostrar',
  'modoPronuncia',
  'outrosIdiomas',
  'intervaloAlternar',
  'largura',
  'tamanhoFonte',
  'textoLongo',
  'velocidadeLetreiro',
  'tooltip',
  'antecipacaoMs',
  'esconderPausado',
  'semLetra',
  'player',
]

const OPCOES_MOSTRAR = [
  ['letra', 'Letra'],
  ['pronuncia', 'Pronúncia'],
  ['traducao', 'Tradução'],
  ['letraEPronuncia', 'Letra e pronúncia'],
  ['alternar', 'Alternar'],
]

const OPCOES_PRONUNCIA = [
  ['simples', 'Simples'],
  ['clara', 'Clara'],
  ['natural', 'Fala natural'],
]

class LetraPainelApplet extends Applet.TextIconApplet {
  constructor(metadata, orientacao, alturaPainel, instancia) {
    super(orientacao, alturaPainel, instancia)
    this.estado = null
    this.fonteAtual = 0
    this.setAllowedLayout(Applet.AllowedLayout.HORIZONTAL)
    this.set_applet_icon_symbolic_name(ICONE)
    this._applet_label.clutter_text.single_line_mode = false
    this.preferencias = new Settings.AppletSettings(this, metadata.uuid, instancia)
    CHAVES.forEach((chave) => {
      this.preferencias.bind(chave, chave, () => this.enviarPreferencia(chave, this[chave]))
    })
    this.montarMenu(orientacao)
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
    this.vigia = Gio.bus_watch_name(
      Gio.BusType.SESSION,
      SERVICO,
      Gio.BusNameWatcherFlags.NONE,
      () => this.chamar('Obter', null, (resposta) => this.receber(resposta[0])),
      () => this.marcarParado(),
    )
  }

  montarMenu(orientacao) {
    this.gerenciadorMenu = new PopupMenu.PopupMenuManager(this)
    this.menu = new Applet.AppletPopupMenu(this, orientacao)
    this.gerenciadorMenu.addMenu(this.menu)
    this.itemStatus = new PopupMenu.PopupMenuItem('Conectando…', { reactive: false })
    this.itemMusica = new PopupMenu.PopupMenuItem('', { reactive: false })
    this.menu.addMenuItem(this.itemStatus)
    this.menu.addMenuItem(this.itemMusica)
    this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem())
    this.itensMostrar = this.criarEscolhas('Mostrar', 'mostrar', OPCOES_MOSTRAR)
    this.itensPronuncia = this.criarEscolhas('Pronúncia', 'modoPronuncia', OPCOES_PRONUNCIA)
    this.criarSincronia()
    this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem())
    this.menu.addAction('Traduzir esta música', () => this.chamar('Traduzir'))
    this.menu.addAction('Buscar a letra de novo', () => this.chamar('RecarregarLetra'))
    this.menu.addAction('Configurações…', () => this.configureApplet())
  }

  criarEscolhas(titulo, chave, opcoes) {
    const submenu = new PopupMenu.PopupSubMenuMenuItem(titulo)
    this.menu.addMenuItem(submenu)
    return opcoes.map(([valor, rotulo]) => {
      const item = new PopupMenu.PopupMenuItem(rotulo)
      item.connect('activate', () => this.enviarPreferencia(chave, valor))
      submenu.menu.addMenuItem(item)
      return [valor, item]
    })
  }

  criarSincronia() {
    this.menuSincronia = new PopupMenu.PopupSubMenuMenuItem('Sincronia')
    this.menu.addMenuItem(this.menuSincronia)
    this.menuSincronia.menu.addAction('Adiantar a letra 0,5 s', () => this.ajustarSincronia(PASSO_SINCRONIA_MS))
    this.menuSincronia.menu.addAction('Atrasar a letra 0,5 s', () => this.ajustarSincronia(-PASSO_SINCRONIA_MS))
    this.menuSincronia.menu.addAction('Zerar o ajuste desta música', () => this.chamar('ZerarSincronia'))
  }

  ajustarSincronia(milissegundos) {
    this.chamar('AjustarSincronia', new GLib.Variant('(i)', [milissegundos]))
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
    const preferencias = this.estado.preferencias
    this.espelharPreferencias(preferencias)
    this.aplicarFonte(preferencias.tamanhoFonte)
    this.set_applet_label(this.estado.texto)
    this.set_applet_tooltip(this.estado.dica || this.estado.status)
    this.itemStatus.label.set_text(this.estado.status)
    this.itemMusica.label.set_text(this.estado.musica || '—')
    this.menuSincronia.label.set_text(this.rotuloSincronia(this.estado.ajusteMs))
    this.itensMostrar.forEach(([valor, item]) => item.setShowDot(valor === preferencias.mostrar))
    this.itensPronuncia.forEach(([valor, item]) => item.setShowDot(valor === preferencias.modoPronuncia))
  }

  rotuloSincronia(ajusteMs) {
    if (!ajusteMs) {
      return 'Sincronia'
    }
    const segundos = (ajusteMs / 1000).toFixed(1).replace('.', ',')
    return `Sincronia (${ajusteMs > 0 ? '+' : ''}${segundos} s)`
  }

  espelharPreferencias(preferencias) {
    CHAVES.forEach((chave) => {
      if (this[chave] !== preferencias[chave]) {
        this.preferencias.setValue(chave, preferencias[chave])
      }
    })
  }

  aplicarFonte(tamanho) {
    if (tamanho === this.fonteAtual) {
      return
    }
    this.fonteAtual = tamanho
    this._applet_label.set_style(tamanho > 0 ? `font-size: ${tamanho}pt;` : null)
  }

  marcarParado() {
    this.estado = null
    this.set_applet_label('')
    this.set_applet_tooltip('O serviço da letra não está rodando')
    this.itemStatus.label.set_text('Serviço parado')
    this.itemMusica.label.set_text('—')
  }

  on_applet_clicked() {
    this.menu.toggle()
  }

  on_applet_removed_from_panel() {
    Gio.DBus.session.signal_unsubscribe(this.sinal)
    Gio.bus_unwatch_name(this.vigia)
    this.preferencias.finalize()
  }
}

function main(metadata, orientacao, alturaPainel, instancia) {
  return new LetraPainelApplet(metadata, orientacao, alturaPainel, instancia)
}
