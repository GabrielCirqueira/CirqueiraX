const Applet = imports.ui.applet
const PopupMenu = imports.ui.popupMenu
const Settings = imports.ui.settings
const Tweener = imports.ui.tweener
const Cinnamon = imports.gi.Cinnamon
const Clutter = imports.gi.Clutter
const Gio = imports.gi.Gio
const GLib = imports.gi.GLib
const St = imports.gi.St

const SERVICO = 'com.cirqueirax.LetraPainel'
const CAMINHO = '/com/cirqueirax/LetraPainel'
const TEMPO_LIMITE_MS = 3000
const PASSO_SINCRONIA_MS = 500
const SALTO_SINCRONIA_MS = 5000
const PASSO_RITMO_PERMIL = 10
const SALTO_RITMO_PERMIL = 50
const INTERVALO_PINTURA_MS = 50
const INTERVALO_ANIMACAO_MS = 90
const INTERVALO_CONTAGEM_MS = 250
const PAUSA_LETREIRO_MS = 1000
const LARGURA_MINIMA_PX = 160
const LARGURA_MAXIMA_NOME_PX = 120
const PASSO_LARGURA_PX = 20
const TAMANHO_MINIMO = 7
const TAMANHO_MAXIMO = 20
const LINHAS_NO_MENU = 6
const PASSO_VOLUME = 5
const INTERVALO_VOLUME_MS = 80
const TAMANHO_CAPA_FILA = 32
const LARGURAS = { compacta: 240, normal: 360, larga: 480 }
const MINIMO_PROXIMA_PX = 40
const ESPACO_PX = 6
const MARGEM_PX = 8
const MARGEM_COM_FUNDO_PX = 20
const LARGURA_ESPERA_PX = 55
const ALTURA_MINIMA_DUAS_LINHAS = 32
const CORES = {
  verde: '#3ecf8e',
  azul: '#4cc2ff',
  roxo: '#b794f6',
  rosa: '#ff7eb6',
  amarelo: '#ffd166',
  branco: '#ffffff',
}
const VERDE_PAUSADO = '#5e8f77'
const BRANCO = '#ffffff'
const CINZA = '#8d8ca2'
const SECUNDARIO = '#a9a8bd'
const INICIO_INVISIVEL = '\u200b'

const CHAVES = [
  'pronunciaIngles',
  'tipoPronuncia',
  'outrosIdiomas',
  'intervaloAlternar',
  'proximaLinha',
  'pintarLinha',
  'mostrarCapa',
  'mostrarIcone',
  'mostrarEqualizador',
  'progressoLinha',
  'progressoMusica',
  'fundo',
  'mostrarNome',
  'mostrarTempo',
  'controlesNaBarra',
  'negrito',
  'mostrarIdioma',
  'contagemIntro',
  'corDestaque',
  'alinhamento',
  'animacao',
  'textoLongo',
  'velocidadeLetreiro',
  'larguraBarra',
  'larguraPx',
  'tamanhoFonte',
  'tamanhoProxima',
  'antecipacaoMs',
  'esconderPausado',
  'semLetra',
  'player',
  'tooltip',
  'botaoPausa',
  'posicaoControles',
  'posicaoPausa',
  'posicaoCapa',
  'posicaoIcone',
  'posicaoEqualizador',
  'posicaoTempo',
  'acaoCtrlClique',
  'acaoCliqueMeio',
  'arredondamento',
  'itensDaFila',
  'capasNaFila',
  'traducaoAbaixo',
  'tamanhoEmbaixo',
  'corEmbaixo',
]

const NOMES_IDIOMA = { en: 'EN', pt: 'PT', misto: 'EN/PT' }
const ERROS = { token: 'token recusado', rede: 'sem conexão', servidor: 'erro no servidor' }

const MENU_ABAS = [
  ['letra', 'Letra'],
  ['fila', 'Fila'],
  ['mostrar', 'Mostrar'],
  ['aparencia', 'Aparência'],
  ['posicoes', 'Posições'],
]
const MENU_EXIBIR = [
  ['desligada', 'Só a letra'],
  ['lugar', 'Pronúncia'],
  ['embaixo', 'Letra + pronúncia'],
  ['traducao', 'Tradução'],
  ['traducaoEmbaixo', 'Letra + tradução'],
  ['alternar', 'Alternar'],
]
const MENU_TIPO = [
  ['simples', 'Simples'],
  ['clara', 'Clara'],
  ['falaNatural', 'Fala natural'],
]
const MENU_CHAVES = [
  ['mostrarCapa', 'Capa'],
  ['mostrarIcone', 'Ícone do player'],
  ['mostrarEqualizador', 'Equalizador'],
  ['proximaLinha', 'Próxima linha'],
  ['traducaoAbaixo', 'Tradução embaixo'],
  ['pintarLinha', 'Karaokê'],
  ['progressoLinha', 'Barra da linha'],
  ['progressoMusica', 'Barra da música'],
  ['mostrarNome', 'Nome da música'],
  ['mostrarTempo', 'Tempo'],
  ['controlesNaBarra', 'Botões na barra'],
  ['botaoPausa', 'Botão de pausa'],
  ['fundo', 'Fundo'],
  ['negrito', 'Negrito'],
  ['mostrarIdioma', 'EN/PT'],
  ['contagemIntro', 'Contagem'],
  ['esconderPausado', 'Sumir na pausa'],
]
const MENU_LARGURA = [
  ['compacta', 'Compacta'],
  ['normal', 'Normal'],
  ['larga', 'Larga'],
]
const MENU_COR = [
  ['verde', 'Verde'],
  ['azul', 'Azul'],
  ['roxo', 'Roxo'],
  ['rosa', 'Rosa'],
  ['amarelo', 'Amarelo'],
  ['branco', 'Branco'],
]
const MENU_ALINHAMENTO = [
  ['esquerda', 'Esquerda'],
  ['centro', 'Centro'],
  ['direita', 'Direita'],
]
const MENU_TEXTO_LONGO = [
  ['reticencias', 'Cortar com …'],
  ['letreiro', 'Letreiro'],
  ['duasLinhas', 'Duas linhas'],
]
const MENU_ANIMACAO = [
  ['suave', 'Suave'],
  ['deslizar', 'Deslizar'],
  ['nenhuma', 'Nenhuma'],
]
const MENU_LADOS = [
  ['esquerda', 'Esquerda'],
  ['direita', 'Direita'],
]
const MENU_ACOES = [
  ['pausar', 'Pausar'],
  ['proxima', 'Próxima'],
  ['anterior', 'Anterior'],
  ['nada', 'Nada'],
]
const MENU_COR_EMBAIXO = [
  ['destaque', 'Destaque'],
  ['branco', 'Branco'],
  ['cinza', 'Cinza'],
  ['verde', 'Verde'],
  ['azul', 'Azul'],
  ['roxo', 'Roxo'],
  ['rosa', 'Rosa'],
  ['amarelo', 'Amarelo'],
]
const MENU_CANTOS = [
  ['quadrado', 'Quadrado'],
  ['suave', 'Suave'],
  ['pilula', 'Pílula'],
]
const MENU_ITENS_FILA = [
  [5, '5'],
  [10, '10'],
  [15, '15'],
  [20, '20'],
]
const MENU_POSICOES = [
  ['posicaoControles', 'Botões'],
  ['posicaoPausa', 'Pausa'],
  ['posicaoCapa', 'Capa'],
  ['posicaoIcone', 'Ícone'],
  ['posicaoEqualizador', 'Equalizador'],
  ['posicaoTempo', 'Tempo'],
]
const ACOES_DO_MOUSE = { pausar: 'PlayPause', proxima: 'Next', anterior: 'Previous' }
const CONTROLES = [
  ['media-skip-backward-symbolic', 'Previous'],
  ['media-playback-start-symbolic', 'PlayPause'],
  ['media-skip-forward-symbolic', 'Next'],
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

function rotulo(classe, texto) {
  return new St.Label({ style_class: classe, text: texto || '' })
}

function descreverRitmo(estado) {
  const versao = { mais_lenta: 'versão mais lenta', mais_rapida: 'versão mais rápida' }[estado.versaoAlterada]
  const partes = [`×${estado.ritmo.toFixed(2).replace('.', ',')}`]
  if (versao && estado.ritmoAutomatico !== 1) {
    partes.push(`${versao} detectada`)
  }
  if (estado.ajusteRitmoPermil) {
    const ajuste = (estado.ajusteRitmoPermil / 10).toFixed(1).replace('.', ',')
    partes.push(`ajuste ${estado.ajusteRitmoPermil > 0 ? '+' : ''}${ajuste}%`)
  }
  return `Velocidade da letra: ${partes.join(' · ')}`
}

function formatarContagem(milissegundos) {
  const segundos = Math.max(0, Math.floor(milissegundos / 1000))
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
    this.pilula = new St.BoxLayout({ vertical: true, style_class: 'cxl-pilula' })
    this.caixa = new St.BoxLayout({ style_class: 'cxl-caixa' })
    this.caixa.clip_to_allocation = true
    this.controles = new St.BoxLayout({ style_class: 'cxl-controles' })
    this.imagensTocar = []
    this.criarControles(this.controles, 14, 'cxl-controle')
    this.pausaNaBarra = new St.Button({ style_class: 'cxl-controle', reactive: true, track_hover: true })
    const imagemPausa = new St.Icon({ icon_name: 'media-playback-pause-symbolic', icon_type: St.IconType.SYMBOLIC, icon_size: 14 })
    this.pausaNaBarra.set_child(imagemPausa)
    this.pausaNaBarra.connect('clicked', () => this.controlar('PlayPause'))
    this.imagensTocar.push(imagemPausa)
    this.capa = new St.Icon({ icon_type: St.IconType.FULLCOLOR })
    this.icone = new St.Icon({ icon_type: St.IconType.FULLCOLOR })
    this.equalizador = this.criarDesenho(10, 11, (area) => this.desenharEqualizador(area))
    this.nome = rotulo('cxl-nome')
    this.coluna = new St.BoxLayout({ vertical: true })
    this.coluna.clip_to_allocation = true
    this.principal = rotulo('cxl-principal')
    this.embaixo = rotulo('cxl-embaixo')
    ;[this.trilhoLinha, this.linhaCheia] = this.criarTrilho('cxl-trilho', 'cxl-cheio')
    this.coluna.add(this.principal, { x_fill: false, x_align: St.Align.START })
    this.coluna.add(this.embaixo, { x_fill: false, x_align: St.Align.START })
    this.coluna.add(this.trilhoLinha, { x_fill: true })
    this.pontos = this.criarDesenho(16, 5, (area) => this.desenharPontos(area))
    this.idioma = rotulo('cxl-idioma')
    this.contagem = rotulo('cxl-contagem')
    this.semLetraEtiqueta = rotulo('cxl-semletra')
    ;[this.espera, this.esperaCheia] = this.criarTrilho('cxl-espera', 'cxl-cheio')
    this.separador = rotulo('cxl-separador', '›')
    this.proxima = rotulo('cxl-proxima')
    this.tempo = rotulo('cxl-tempo')
    ;[this.trilhoMusica, this.musicaCheia] = this.criarTrilho('cxl-trilho', 'cxl-cheio')
    const centralizado = { y_align: St.Align.MIDDLE, y_fill: false }
    this.pecas = [
      this.controles,
      this.pausaNaBarra,
      this.capa,
      this.icone,
      this.equalizador,
      this.nome,
      this.coluna,
      this.pontos,
      this.idioma,
      this.contagem,
      this.semLetraEtiqueta,
      this.espera,
      this.separador,
      this.proxima,
      this.tempo,
    ]
    this.meio = new St.BoxLayout({ style_class: 'cxl-caixa' })
    this.miolo = new St.BoxLayout({ style_class: 'cxl-caixa' })
    this.meio.add(this.miolo, { expand: true, x_fill: false, x_align: St.Align.START, y_align: St.Align.MIDDLE, y_fill: false })
    this.caixa.add(this.meio, { expand: true, x_fill: true, y_align: St.Align.MIDDLE, y_fill: false })
    this.pilula.add(this.caixa, { x_fill: true })
    this.pilula.add(this.trilhoMusica, { x_fill: true })
    this.actor.add(this.pilula, centralizado)
    this.ordenarPecas({
      posicaoControles: 'esquerda',
      posicaoPausa: 'direita',
      posicaoCapa: 'esquerda',
      posicaoIcone: 'esquerda',
      posicaoEqualizador: 'esquerda',
      posicaoTempo: 'direita',
    })
  }

  ordenarPecas(opcoes) {
    const movediças = [
      ['posicaoControles', this.controles],
      ['posicaoPausa', this.pausaNaBarra],
      ['posicaoCapa', this.capa],
      ['posicaoIcone', this.icone],
      ['posicaoEqualizador', this.equalizador],
      ['posicaoTempo', this.tempo],
    ]
    const lado = (alvo) => movediças.filter(([chave]) => opcoes[chave] === alvo).map(([, peca]) => peca)
    const fixas = [
      this.nome,
      this.coluna,
      this.pontos,
      this.idioma,
      this.contagem,
      this.semLetraEtiqueta,
      this.espera,
      this.separador,
      this.proxima,
    ]
    const esquerda = lado('esquerda')
    const direita = lado('direita')
    const assinatura = [esquerda, direita].map((grupo) => grupo.map((peca) => this.pecas.indexOf(peca)).join(',')).join('|')
    if (assinatura === this.ordemDasPecas) {
      return
    }
    this.ordemDasPecas = assinatura
    const centralizado = { y_align: St.Align.MIDDLE, y_fill: false }
    ;[...movediças.map(([, peca]) => peca), ...fixas].forEach((peca) => {
      if (peca.get_parent()) {
        peca.get_parent().remove_child(peca)
      }
    })
    this.caixa.remove_child(this.meio)
    esquerda.forEach((peca) => this.caixa.add(peca, centralizado))
    this.caixa.add(this.meio, { expand: true, x_fill: true, y_align: St.Align.MIDDLE, y_fill: false })
    direita.forEach((peca) => this.caixa.add(peca, centralizado))
    fixas.forEach((peca) => this.miolo.add(peca, centralizado))
  }

  criarTrilho(classe, classeCheia) {
    const trilho = new St.Bin({ style_class: classe, x_align: St.Align.START })
    const cheio = new St.Widget({ style_class: classeCheia })
    trilho.set_child(cheio)
    return [trilho, cheio]
  }

  criarControles(caixa, tamanho, classe) {
    CONTROLES.forEach(([nomeIcone, acao]) => {
      const botao = new St.Button({ style_class: classe, reactive: true, track_hover: true })
      const imagem = new St.Icon({ icon_name: nomeIcone, icon_type: St.IconType.SYMBOLIC, icon_size: tamanho })
      botao.set_child(imagem)
      botao.connect('clicked', () => this.controlar(acao))
      caixa.add(botao, { y_align: St.Align.MIDDLE, y_fill: false })
      if (acao === 'PlayPause') {
        this.imagensTocar.push(imagem)
      }
    })
  }

  corDaLinhaDeBaixo() {
    const escolhida = this.estado ? this.estado.opcoes.corEmbaixo : 'destaque'
    if (escolhida === 'cinza') {
      return SECUNDARIO
    }
    return CORES[escolhida] || this.cor()
  }

  cor() {
    return this.estado ? CORES[this.estado.opcoes.corDestaque] : CORES.verde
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
    const hexadecimal = this.cor()
    const [vermelho, verde, azul] = [1, 3, 5].map((inicio) => parseInt(hexadecimal.slice(inicio, inicio + 2), 16) / 255)
    contexto.setSourceRGBA(vermelho, verde, azul, 1)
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
    return (estado.posicaoMs + corrida) * (estado.ritmo || 1) + estado.opcoes.antecipacaoMs + estado.ajusteMs
  }

  redesenhar() {
    const estado = this.estado
    if (!estado) {
      return
    }
    const opcoes = estado.opcoes
    const pausado = estado.estado === 'pausado'
    const compacto =
      estado.estado === 'nada' ||
      estado.estado === 'escondida' ||
      (pausado && opcoes.esconderPausado) ||
      (estado.estado === 'semLetra' && opcoes.semLetra === 'nada')
    this.pecas
      .filter((peca) => peca !== this.controles && peca !== this.pausaNaBarra)
      .forEach((peca) => {
        peca.visible = false
      })
    this.embaixo.visible = false
    this.trilhoLinha.visible = false
    this.trilhoMusica.visible = false
    this.corte = -1
    this.principal.translation_x = 0
    this.ordenarPecas(opcoes)
    this.pilula.set_style_class_name(
      opcoes.fundo && !compacto ? `cxl-pilula cxl-fundo cxl-cantos-${opcoes.arredondamento}` : 'cxl-pilula',
    )
    this.mostrarEnfeites(estado, compacto)
    if (!compacto) {
      this.mostrarConteudo(estado)
      this.mostrarExtras(estado)
    }
    this.distribuir(compacto)
    this.ligarRelogios(estado, compacto)
    this.set_applet_tooltip(estado.dica || estado.status)
    this.desenharMenu(estado)
  }

  ligarRelogios(estado, compacto) {
    const ativo = estado.tocando && !compacto
    const animar = ativo && (this.equalizador.visible || this.pontos.visible)
    const pintar = ativo && (estado.estado === 'linha' || estado.estado === 'instrumental')
    const lento = ativo && (estado.estado === 'intro' || this.tempo.visible || this.trilhoMusica.visible)
    this.ligarRelogio('animacao', animar, INTERVALO_ANIMACAO_MS, () => {
      this.fase += 1
      this.equalizador.queue_repaint()
      this.pontos.queue_repaint()
    })
    this.ligarRelogio('pintura', pintar, INTERVALO_PINTURA_MS, () => this.pintar())
    this.ligarRelogio('lento', lento, INTERVALO_CONTAGEM_MS, () => this.atualizarLentos())
  }

  lado() {
    return Math.max(16, Math.min(30, this.alturaDoPainel() - 12))
  }

  mostrarEnfeites(estado, compacto) {
    const opcoes = estado.opcoes
    const comProblema = estado.estado === 'nada' || estado.estado === 'buscando' || estado.estado === 'erro'
    this.controles.visible = Boolean(opcoes.controlesNaBarra && !compacto && estado.musica)
    this.pausaNaBarra.visible = Boolean(opcoes.botaoPausa && !compacto && estado.musica)
    if (opcoes.mostrarCapa && estado.capa) {
      this.capa.set_gicon(new Gio.FileIcon({ file: Gio.File.new_for_path(estado.capa) }))
      this.capa.set_icon_size(this.lado())
      this.capa.visible = true
    }
    if (comProblema) {
      this.definirIcone('cinza')
    } else if (estado.estado === 'pausado') {
      this.definirIcone('pausa')
    } else if (opcoes.mostrarIcone) {
      this.definirIcone(estado.player)
    }
    this.equalizador.visible = Boolean(opcoes.mostrarEqualizador && !compacto && !comProblema)
    if (compacto && !this.capa.visible && !this.icone.visible) {
      this.definirIcone(estado.player)
    }
  }

  definirIcone(nome) {
    const arquivo = Gio.File.new_for_path(`${this.pasta}/icones/${nome}.svg`)
    this.icone.set_gicon(new Gio.FileIcon({ file: arquivo }))
    this.icone.set_icon_size(Math.max(12, Math.round(this.alturaDoPainel() * 0.42)))
    this.icone.visible = true
  }

  tamanhos() {
    const altura = this.alturaDoPainel()
    const opcoes = this.estado ? this.estado.opcoes : {}
    const fonte = opcoes.tamanhoFonte
    const proxima = opcoes.tamanhoProxima
    return {
      principal: fonte || Math.max(10, Math.round(altura * 0.28)),
      dupla: fonte || Math.max(10, Math.round(altura * 0.27)),
      menor:
        opcoes.tamanhoEmbaixo ||
        (fonte ? Math.max(TAMANHO_MINIMO, Math.round(fonte * 0.8)) : Math.max(9, Math.round(altura * 0.2))),
      proxima: proxima || Math.max(9, Math.round(altura * 0.22)),
    }
  }

  escrever(destino, classe, marcado, tamanho) {
    const negrito = classe === 'cxl-principal' && this.estado && !this.estado.opcoes.negrito
    destino.set_style_class_name(classe)
    destino.set_style(`font-size: ${tamanho}px;${negrito ? ' font-weight: normal;' : ''}`)
    destino.clutter_text.set_markup(marcado)
    destino.visible = true
  }

  mostrarTitulo(estado) {
    const artista = estado.artista ? colorir(` — ${estado.artista}`, SECUNDARIO) : ''
    const marcado = `${escapar(estado.titulo)}<span weight="normal">${artista}</span>`
    this.coluna.visible = true
    this.escrever(this.principal, 'cxl-titulo', marcado, this.tamanhos().principal)
  }

  mostrarConteudo(estado) {
    const opcoes = estado.opcoes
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
    if (estado.rotuloSemLetra) {
      this.semLetraEtiqueta.set_text(estado.rotuloSemLetra)
      this.semLetraEtiqueta.visible = true
    }
    if (estado.estado !== 'intro') {
      return
    }
    const idioma = NOMES_IDIOMA[estado.idiomaMusica]
    this.idioma.set_text(idioma || '')
    this.idioma.visible = Boolean(opcoes.mostrarIdioma && idioma)
    this.atualizarContagem()
  }

  mostrarExtras(estado) {
    const opcoes = estado.opcoes
    const comLetra = Boolean(estado.linha || estado.trecho)
    if (opcoes.mostrarNome && comLetra) {
      this.escrever(this.nome, 'cxl-nome', escapar(estado.titulo), this.tamanhos().proxima)
    }
    if (opcoes.mostrarTempo && estado.musica && estado.estado !== 'erro') {
      this.tempo.set_style(`font-size: ${this.tamanhos().proxima}px;`)
      this.tempo.visible = true
    }
    this.trilhoMusica.visible = Boolean(opcoes.progressoMusica && estado.duracaoMs > 0)
    this.atualizarLentos()
  }

  posicaoDaMusica() {
    const estado = this.estado
    const corrida = estado.tocando ? Math.max(0, Date.now() - estado.posicaoLidaEm * 1000) : 0
    return estado.posicaoMs + corrida
  }

  atualizarLentos() {
    const estado = this.estado
    if (estado.estado === 'intro') {
      this.atualizarContagem()
    }
    if (this.tempo.visible) {
      this.tempo.set_text(formatarContagem(this.posicaoDaMusica()))
    }
    if (this.trilhoMusica.visible) {
      const fracao = Math.max(0, Math.min(1, this.posicaoDaMusica() / estado.duracaoMs))
      this.musicaCheia.set_style(`background-color: ${this.cor()};`)
      this.musicaCheia.set_width(Math.round(this.larguraTotal() * fracao))
    }
  }

  atualizarContagem() {
    const falta = (this.estado.inicioPrimeiraLinhaMs - this.posicaoAlvo()) / (this.estado.ritmo || 1)
    const visivel = this.estado.opcoes.contagemIntro && falta >= 1000
    const mudou = visivel !== this.contagem.visible
    this.contagem.set_text(visivel ? formatarContagem(falta) : '')
    this.contagem.set_style(`background-color: ${this.cor()};`)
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
    const substituir = linha.embaixo && !linha.traducaoAbaixo && !this.emDuasLinhas(estado)
    return substituir ? linha.embaixo : linha.principal
  }

  fracaoDaLinha(estado) {
    const duracao = Math.max(1, estado.linha.fimMs - estado.linha.inicioMs)
    return Math.max(0, Math.min(1, (this.posicaoAlvo() - estado.linha.inicioMs) / duracao))
  }

  marcarPintura(estado) {
    const texto = this.textoPintado(estado)
    const pausado = estado.estado === 'pausado'
    const corte = estado.opcoes.pintarLinha ? corteDaPintura(texto, this.fracaoDaLinha(estado)) : 0
    if (corte === this.corte) {
      return null
    }
    this.corte = corte
    return (
      INICIO_INVISIVEL +
      colorir(texto.slice(0, corte), pausado ? VERDE_PAUSADO : this.cor()) +
      colorir(texto.slice(corte), pausado ? CINZA : BRANCO)
    )
  }

  mostrarLinha(estado) {
    const duas = this.emDuasLinhas(estado)
    const tamanhos = this.tamanhos()
    const quebrar = !duas && estado.opcoes.textoLongo === 'duasLinhas'
    this.coluna.visible = true
    this.principal.clutter_text.single_line_mode = !quebrar
    this.principal.clutter_text.line_wrap = quebrar
    this.escrever(
      this.principal,
      'cxl-principal',
      this.marcarPintura(estado),
      duas || quebrar ? tamanhos.dupla : tamanhos.principal,
    )
    if (duas) {
      this.escrever(this.embaixo, 'cxl-embaixo', escapar(estado.linha.embaixo), tamanhos.menor)
      this.embaixo.set_style(`font-size: ${tamanhos.menor}px; color: ${this.corDaLinhaDeBaixo()};`)
    }
    if (estado.opcoes.progressoLinha) {
      this.trilhoLinha.visible = true
    }
    if (estado.proxima && estado.opcoes.proximaLinha) {
      this.mostrarProxima(estado.proxima.texto, 'cxl-proxima')
    }
    this.animarTroca(estado)
  }

  animarTroca(estado) {
    const chave = `${estado.musica}|${estado.linha.indice}|${estado.linha.principal}`
    const tipo = estado.opcoes.animacao
    if (chave === this.chaveDaLinha) {
      return
    }
    this.chaveDaLinha = chave
    Tweener.removeTweens(this.coluna)
    this.coluna.translation_y = 0
    this.coluna.opacity = 255
    if (tipo === 'nenhuma') {
      return
    }
    this.coluna.opacity = 0
    this.coluna.translation_y = tipo === 'deslizar' ? 10 : 0
    Tweener.addTween(this.coluna, { opacity: 255, translation_y: 0, time: 0.18, transition: 'easeOutQuad' })
  }

  mostrarProxima(texto, classe) {
    const tamanhos = this.tamanhos()
    this.separador.set_style(`font-size: ${tamanhos.proxima + 1}px;`)
    this.separador.visible = true
    this.escrever(this.proxima, classe, escapar(texto), tamanhos.proxima)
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
    this.esperaCheia.set_style(`background-color: ${this.cor()};`)
    this.esperaCheia.set_width(Math.round(largura))
  }

  pintar() {
    const estado = this.estado
    if (estado.estado === 'instrumental') {
      this.encherEspera()
      return
    }
    const marcado = this.marcarPintura(estado)
    if (marcado !== null) {
      this.principal.clutter_text.set_markup(marcado)
    }
    if (this.trilhoLinha.visible) {
      this.linhaCheia.set_style(`background-color: ${this.cor()};`)
      this.linhaCheia.set_width(Math.round(this.coluna.width * this.fracaoDaLinha(estado)))
    }
    this.correrLetreiro(estado)
  }

  correrLetreiro(estado) {
    if (estado.opcoes.textoLongo !== 'letreiro' || !this.sobraDoLetreiro) {
      return
    }
    const decorrido = Math.max(0, this.posicaoAlvo() - estado.linha.inicioMs - PAUSA_LETREIRO_MS)
    const porLetra = this.principal.width / Math.max(1, this.textoPintado(estado).length)
    const andado = (decorrido / 1000) * estado.opcoes.velocidadeLetreiro * porLetra
    this.principal.translation_x = -Math.round(Math.min(this.sobraDoLetreiro, andado))
  }

  larguraTotal() {
    const opcoes = this.estado.opcoes
    const escolhida = opcoes.larguraPx ? Math.max(LARGURA_MINIMA_PX, opcoes.larguraPx) : LARGURAS[opcoes.larguraBarra]
    return escolhida * global.ui_scale
  }

  alinhar() {
    const alinhamentos = { esquerda: St.Align.START, centro: St.Align.MIDDLE, direita: St.Align.END }
    this.meio.child_set_property(this.miolo, 'x-align', alinhamentos[this.estado.opcoes.alinhamento])
  }

  larguraNatural(peca) {
    peca.set_width(-1)
    return Math.ceil(peca.get_preferred_width(-1)[1])
  }

  distribuir(compacto) {
    const escala = global.ui_scale
    this.sobraDoLetreiro = 0
    if (compacto) {
      this.pilula.set_width(-1)
      return
    }
    const total = this.larguraTotal()
    this.pilula.set_width(total)
    this.alinhar()
    if (this.nome.visible) {
      this.nome.set_width(Math.min(this.larguraNatural(this.nome), LARGURA_MAXIMA_NOME_PX * escala))
    }
    const flexiveis = [this.coluna, this.separador, this.proxima]
    const fixas = this.pecas.filter((peca) => peca.visible && !flexiveis.includes(peca))
    const ocupado = fixas.reduce((soma, peca) => soma + peca.get_preferred_width(-1)[1] + ESPACO_PX * escala, 0)
    const margem = this.estado.opcoes.fundo ? MARGEM_COM_FUNDO_PX : MARGEM_PX
    let sobra = total - ocupado - margem * escala
    if (this.coluna.visible) {
      sobra -= this.distribuirColuna(Math.max(0, sobra)) + ESPACO_PX * escala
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

  distribuirColuna(disponivel) {
    const opcoes = this.estado.opcoes
    this.coluna.set_width(-1)
    const principal = this.larguraNatural(this.principal)
    const embaixo = this.embaixo.visible ? this.larguraNatural(this.embaixo) : 0
    const largura = Math.min(Math.max(principal, embaixo), disponivel)
    const correr = opcoes.textoLongo === 'letreiro' && Boolean(this.estado.linha) && principal > largura
    this.sobraDoLetreiro = correr ? principal - largura : 0
    this.principal.set_width(correr ? principal : Math.min(principal, largura))
    if (this.embaixo.visible) {
      this.embaixo.set_width(Math.min(embaixo, largura))
    }
    this.coluna.set_width(largura)
    return largura
  }

  montarMenu(orientacao) {
    this.gerenciadorMenu = new PopupMenu.PopupMenuManager(this)
    this.menu = new Applet.AppletPopupMenu(this, orientacao)
    this.gerenciadorMenu.addMenu(this.menu)
    this.alinharMenuAEsquerda()
    const secao = new PopupMenu.PopupMenuSection()
    const conteudo = new St.BoxLayout({ vertical: true, style_class: 'cxl-menu' })
    conteudo.add(this.criarCartao())
    conteudo.add(this.criarTempo())
    const controles = new St.BoxLayout({ style_class: 'cxl-menu-controles' })
    this.criarControles(controles, 22, 'cxl-controle')
    conteudo.add(controles, { x_fill: false, x_align: St.Align.MIDDLE })
    conteudo.add(this.criarVolume())
    this.marcadores = []
    this.abas = {}
    this.botoesAba = this.criarFileira(conteudo, MENU_ABAS, MENU_ABAS.length, (valor) => this.abrirAba(valor))
    MENU_ABAS.forEach(([valor]) => {
      this.abas[valor] = new St.BoxLayout({ vertical: true, style_class: 'cxl-aba' })
      conteudo.add(this.abas[valor])
    })
    this.montarAbaLetra(this.abas.letra)
    this.montarAbaFila(this.abas.fila)
    this.montarAbaMostrar(this.abas.mostrar)
    this.montarAbaAparencia(this.abas.aparencia)
    this.montarAbaPosicoes(this.abas.posicoes)
    this.abrirAba('letra')
    secao.actor.add_actor(conteudo)
    this.menu.addMenuItem(secao)
    this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem())
    this.menu.addAction('Traduzir esta música', () => this.chamar('Traduzir'))
    this.menu.addAction('Buscar a letra de novo', () => this.chamar('RecarregarLetra'))
    this.menu.addAction('Todas as configurações…', () => this.configureApplet())
    this.menu.connect('open-state-changed', (menu, aberto) => this.acompanharMenu(aberto))
  }

  alinharMenuAEsquerda() {
    const calcular = this.menu._calculatePosition.bind(this.menu)
    this.menu._calculatePosition = () => {
      const caixa = Cinnamon.util_get_transformed_allocation(this.actor)
      const [, , largura] = this.menu.actor.get_preferred_size()
      this.menu._slidePosition = caixa.x1 + largura / 2
      return calcular()
    }
  }

  abrirAba(escolhida) {
    Object.keys(this.abas).forEach((valor) => {
      this.abas[valor].visible = valor === escolhida
    })
    this.marcar(this.botoesAba, (valor) => valor === escolhida)
    this.abaAberta = escolhida
    this.musicaDaFila = ''
    if (this.estado) {
      this.pedirFila(this.estado)
    }
  }

  pedirFila(estado) {
    if (this.abaAberta !== 'fila' || !this.menu.isOpen || this.musicaDaFila === estado.musica) {
      return
    }
    this.musicaDaFila = estado.musica
    this.chamar('PedirFila')
  }

  criarCartao() {
    const cartao = new St.BoxLayout({ style_class: 'cxl-cartao' })
    this.capaGrande = new St.Icon({ icon_type: St.IconType.FULLCOLOR, icon_size: 64 })
    const textos = new St.BoxLayout({ vertical: true })
    this.menuTitulo = rotulo('cxl-menu-titulo')
    this.menuArtista = rotulo('')
    this.menuStatus = rotulo('cxl-apagado')
    textos.add(this.menuTitulo)
    textos.add(this.menuArtista)
    textos.add(this.menuStatus)
    cartao.add(this.capaGrande)
    cartao.add(textos, { y_align: St.Align.MIDDLE, y_fill: false })
    return cartao
  }

  criarTempo() {
    const linha = new St.BoxLayout({ style_class: 'cxl-menu-tempo' })
    this.menuPosicao = rotulo('cxl-apagado', '0:00')
    this.menuDuracao = rotulo('cxl-apagado', '0:00')
    this.barraDoTempo = new PopupMenu.PopupSliderMenuItem(0)
    this.barraDoTempo.actor.add_style_class_name('cxl-barra-tempo')
    this.barraDoTempo.connect('drag-begin', () => {
      this.arrastando = true
    })
    this.barraDoTempo.connect('value-changed', (barra, valor) => this.moverBarra(valor))
    this.barraDoTempo.connect('drag-end', () => {
      this.arrastando = false
      this.posicionarPelaBarra(this.barraDoTempo._value)
    })
    const centralizado = { y_align: St.Align.MIDDLE, y_fill: false }
    linha.add(this.menuPosicao, centralizado)
    linha.add(this.barraDoTempo.actor, { expand: true, y_align: St.Align.MIDDLE, y_fill: false })
    linha.add(this.menuDuracao, centralizado)
    return linha
  }

  moverBarra(valor) {
    if (!this.estado) {
      return
    }
    if (this.arrastando) {
      this.menuPosicao.set_text(formatarContagem(valor * this.estado.duracaoMs))
      return
    }
    this.posicionarPelaBarra(valor)
  }

  posicionarPelaBarra(fracao) {
    if (this.estado && this.estado.duracaoMs > 0) {
      this.posicionar(fracao * this.estado.duracaoMs)
    }
  }

  posicionar(milissegundos) {
    const alvo = Math.max(0, Math.round(milissegundos))
    this.estado.posicaoMs = alvo
    this.estado.posicaoLidaEm = Date.now() / 1000
    this.menuPosicao.set_text(formatarContagem(alvo))
    this.chamar('Posicionar', new GLib.Variant('(i)', [alvo]))
  }

  criarVolume() {
    const linha = new St.BoxLayout({ style_class: 'cxl-menu-tempo' })
    this.botaoMudo = new St.Button({ style_class: 'cxl-controle', reactive: true, track_hover: true })
    this.iconeVolume = new St.Icon({ icon_name: 'audio-volume-high-symbolic', icon_type: St.IconType.SYMBOLIC, icon_size: 16 })
    this.botaoMudo.set_child(this.iconeVolume)
    this.botaoMudo.connect('clicked', () => this.chamar('Silenciar', null, () => this.atualizar()))
    this.barraDoVolume = new PopupMenu.PopupSliderMenuItem(0)
    this.barraDoVolume.actor.add_style_class_name('cxl-barra-tempo')
    this.barraDoVolume.connect('drag-begin', () => {
      this.arrastandoVolume = true
    })
    this.barraDoVolume.connect('value-changed', (barra, valor) => this.mudarVolume(valor, false))
    this.barraDoVolume.connect('drag-end', () => {
      this.arrastandoVolume = false
      this.mudarVolume(this.barraDoVolume._value, true)
    })
    this.menuVolume = rotulo('cxl-apagado cxl-porcento')
    const centralizado = { y_align: St.Align.MIDDLE, y_fill: false }
    linha.add(this.botaoMudo, centralizado)
    linha.add(this.barraDoVolume.actor, { expand: true, y_align: St.Align.MIDDLE, y_fill: false })
    linha.add(this.menuVolume, centralizado)
    this.avisoVolume = rotulo('cxl-apagado')
    const caixa = new St.BoxLayout({ vertical: true })
    caixa.add(linha)
    caixa.add(this.avisoVolume)
    this.linhaVolume = linha
    return caixa
  }

  mudarVolume(valor, definitivo) {
    const nivel = Math.round(valor * 100)
    const agora = Date.now()
    this.menuVolume.set_text(`${nivel}%`)
    if (!definitivo && agora - (this.volumeEnviadoEm || 0) < INTERVALO_VOLUME_MS) {
      return
    }
    this.volumeEnviadoEm = agora
    this.chamar('DefinirVolume', new GLib.Variant('(i)', [nivel]))
  }

  desenharVolume(volume) {
    this.linhaVolume.visible = volume.disponivel
    this.avisoVolume.visible = !volume.disponivel
    this.avisoVolume.set_text(volume.motivo)
    if (this.arrastandoVolume) {
      return
    }
    const nivel = volume.mudo ? 0 : volume.nivel
    this.barraDoVolume.setValue(nivel / 100)
    this.menuVolume.set_text(`${nivel}%`)
    const faixa = nivel > 66 ? 'high' : nivel > 33 ? 'medium' : 'low'
    this.iconeVolume.set_icon_name(`audio-volume-${nivel ? faixa : 'muted'}-symbolic`)
  }

  criarBotao(texto, acao) {
    const botao = new St.Button({ style_class: 'cxl-botao', label: texto, reactive: true, track_hover: true })
    botao.connect('clicked', acao)
    return botao
  }

  criarFileira(destino, opcoes, porLinha, acao) {
    let linha = null
    return opcoes.map(([valor, texto], indice) => {
      if (indice % porLinha === 0) {
        linha = new St.BoxLayout({ style_class: 'cxl-fileira' })
        destino.add(linha)
      }
      const botao = this.criarBotao(texto, () => acao(valor))
      linha.add(botao)
      return [valor, botao]
    })
  }

  criarEscolha(destino, titulo, chave, opcoes, porLinha) {
    destino.add(rotulo('cxl-apagado', titulo))
    const botoes = this.criarFileira(destino, opcoes, porLinha, (valor) => this.enviarPreferencia(chave, valor))
    this.marcadores.push((atuais) => this.marcar(botoes, (valor) => atuais[chave] === valor))
  }

  criarPasso(destino, titulo, descrever, mudar) {
    const linha = new St.BoxLayout({ style_class: 'cxl-fileira' })
    const valor = rotulo('cxl-valor')
    const centralizado = { y_align: St.Align.MIDDLE, y_fill: false }
    linha.add(rotulo('cxl-passo-titulo', titulo), centralizado)
    linha.add(this.criarBotao('−', () => mudar(-1)))
    linha.add(valor, centralizado)
    linha.add(this.criarBotao('+', () => mudar(1)))
    linha.add(this.criarBotao('Auto', () => mudar(0)))
    destino.add(linha)
    this.marcadores.push((atuais) => valor.set_text(descrever(atuais)))
  }

  mudarTamanho(chave, direcao) {
    if (!this.estado) {
      return
    }
    const atual = this.estado.opcoes[chave]
    const padroes = { tamanhoFonte: this.tamanhos().principal, tamanhoEmbaixo: this.tamanhos().menor }
    const base = atual || padroes[chave] || this.tamanhos().proxima
    const novo = direcao ? Math.max(TAMANHO_MINIMO, Math.min(TAMANHO_MAXIMO, base + direcao)) : 0
    this.enviarPreferencia(chave, novo)
  }

  mudarLargura(direcao) {
    if (!this.estado) {
      return
    }
    const atual = this.estado.opcoes.larguraPx || LARGURAS[this.estado.opcoes.larguraBarra]
    const novo = Math.round(atual / PASSO_LARGURA_PX + direcao) * PASSO_LARGURA_PX
    this.enviarPreferencia('larguraPx', direcao ? Math.max(LARGURA_MINIMA_PX, Math.min(900, novo)) : 0)
  }

  montarAbaLetra(aba) {
    const caixa = new St.BoxLayout({ vertical: true, style_class: 'cxl-linhas' })
    this.caixaLinhas = caixa
    this.semLinhas = rotulo('cxl-linha-atual')
    caixa.add(this.semLinhas)
    this.menuLinhas = Array.from({ length: LINHAS_NO_MENU }, (_, indice) => {
      const botao = new St.Button({ reactive: true, track_hover: true, x_align: St.Align.START })
      const texto = rotulo('')
      botao.set_child(texto)
      botao.connect('clicked', () => this.irParaLinha(indice))
      caixa.add(botao, { x_fill: true })
      return [botao, texto]
    })
    aba.add(caixa)
    this.textoSimplesRolagem = new St.ScrollView({ style_class: 'cxl-texto-simples', hscrollbar_policy: St.PolicyType.NEVER })
    this.textoSimples = new St.BoxLayout({ vertical: true })
    this.textoSimplesRolagem.add_actor(this.textoSimples)
    this.textoSimplesRolagem.visible = false
    aba.add(this.textoSimplesRolagem)
    this.textoSimplesDesenhado = ''
    this.dicaLinhas = rotulo('cxl-apagado', 'Clique numa linha para a música ir até ela')
    aba.add(this.dicaLinhas)
    this.criarEscolha(aba, 'Mostrar na barra', 'pronunciaIngles', MENU_EXIBIR, 3)
    this.criarEscolha(aba, 'Tipo de pronúncia', 'tipoPronuncia', MENU_TIPO, 3)
    this.menuSincronia = rotulo('cxl-apagado', 'Sincronia')
    aba.add(this.menuSincronia)
    const saltos = [
      [-SALTO_SINCRONIA_MS, 'Atrasar 5 s'],
      [SALTO_SINCRONIA_MS, 'Adiantar 5 s'],
    ]
    this.criarFileira(aba, saltos, 2, (valor) => this.ajustarSincronia(valor))
    const passos = [
      [-PASSO_SINCRONIA_MS, 'Atrasar 0,5 s'],
      [PASSO_SINCRONIA_MS, 'Adiantar 0,5 s'],
      [0, 'Zerar'],
    ]
    this.criarFileira(aba, passos, 3, (valor) =>
      valor ? this.ajustarSincronia(valor) : this.chamar('ZerarSincronia'),
    )
    this.menuRitmo = rotulo('cxl-apagado', 'Velocidade da letra')
    aba.add(this.menuRitmo)
    const saltosRitmo = [
      [-SALTO_RITMO_PERMIL, 'Mais lenta 5%'],
      [SALTO_RITMO_PERMIL, 'Mais rápida 5%'],
    ]
    this.criarFileira(aba, saltosRitmo, 2, (valor) => this.ajustarRitmo(valor))
    const passosRitmo = [
      [-PASSO_RITMO_PERMIL, 'Mais lenta 1%'],
      [PASSO_RITMO_PERMIL, 'Mais rápida 1%'],
      [0, 'Automática'],
    ]
    this.criarFileira(aba, passosRitmo, 3, (valor) =>
      valor ? this.ajustarRitmo(valor) : this.chamar('ZerarRitmo'),
    )
  }

  irParaLinha(indice) {
    const linha = this.estado && this.estado.vizinhas[indice]
    if (linha) {
      this.posicionar((linha.inicioMs - this.estado.ajusteMs - this.estado.opcoes.antecipacaoMs) / (this.estado.ritmo || 1))
    }
  }

  desenharTextoSimples(estado) {
    const itens = estado.letraSimples || []
    this.textoSimplesRolagem.visible = itens.length > 0
    this.dicaLinhas.set_text(
      itens.length ? 'Letra sem tempo: ela não acompanha a música' : 'Clique numa linha para a música ir até ela',
    )
    const assinatura = JSON.stringify(itens)
    if (assinatura === this.textoSimplesDesenhado) {
      return
    }
    this.textoSimplesDesenhado = assinatura
    this.textoSimples.destroy_all_children()
    itens.forEach((item) => {
      const caixa = new St.BoxLayout({ vertical: true, style_class: 'cxl-linha-simples' })
      caixa.add(rotulo('', item.texto))
      if (item.embaixo) {
        caixa.add(rotulo('cxl-apagado', item.embaixo))
      }
      this.textoSimples.add(caixa)
    })
  }

  desenharLinhas(estado) {
    this.desenharTextoSimples(estado)
    const comTextoSimples = Boolean((estado.letraSimples || []).length)
    this.caixaLinhas.visible = !comTextoSimples
    this.semLinhas.visible = !estado.vizinhas.length && !comTextoSimples
    this.semLinhas.set_text(estado.texto || '—')
    this.menuLinhas.forEach(([botao, texto], indice) => {
      const linha = estado.vizinhas[indice]
      botao.visible = Boolean(linha)
      if (!linha) {
        return
      }
      botao.set_style_class_name(linha.atual ? 'cxl-linha cxl-linha-agora' : 'cxl-linha')
      texto.set_text(linha.texto)
    })
  }

  montarAbaFila(aba) {
    this.filaAviso = rotulo('cxl-apagado')
    aba.add(this.filaAviso)
    this.filaRolagem = new St.ScrollView({ style_class: 'cxl-fila', hscrollbar_policy: St.PolicyType.NEVER })
    this.filaLista = new St.BoxLayout({ vertical: true })
    this.filaRolagem.add_actor(this.filaLista)
    this.filaRolagem.get_vscroll_bar().get_adjustment().connect('notify::value', () => this.atualizarItensClicaveis())
    aba.add(this.filaRolagem)
    this.filaDesenhada = ''
    this.criarEscolha(aba, 'Músicas mostradas', 'itensDaFila', MENU_ITENS_FILA, 4)
    const capas = this.criarFileira(aba, [['capasNaFila', 'Capas na fila']], 1, () => {
      if (this.estado) {
        this.enviarPreferencia('capasNaFila', !this.estado.opcoes.capasNaFila)
      }
    })
    this.marcadores.push((atuais) => this.marcar(capas, () => atuais.capasNaFila))
  }

  criarItemDaFila(item, indice, comCapa) {
    const botao = new St.Button({ style_class: 'cxl-item-fila', reactive: true, track_hover: true, x_align: St.Align.START })
    const linha = new St.BoxLayout({ style_class: 'cxl-item-caixa' })
    const arquivo = item.capa || `${this.pasta}/icones/spotify.svg`
    if (comCapa) {
      linha.add(
        new St.Icon({
          gicon: new Gio.FileIcon({ file: Gio.File.new_for_path(arquivo) }),
          icon_type: St.IconType.FULLCOLOR,
          icon_size: TAMANHO_CAPA_FILA,
        }),
      )
    }
    const textos = new St.BoxLayout({ vertical: true, style_class: 'cxl-item-textos' })
    textos.add(rotulo('', item.titulo))
    textos.add(rotulo('cxl-apagado', item.artista))
    linha.add(textos, { y_align: St.Align.MIDDLE, y_fill: false })
    botao.set_child(linha)
    botao.connect('button-press-event', (ator, evento) => {
      this.itemPressionado = evento.get_button() === 1 ? botao : null
      return Clutter.EVENT_PROPAGATE
    })
    botao.connect('button-release-event', (ator, evento) => {
      const valido = this.itemPressionado === botao && evento.get_button() === 1 && this.itemVisivel(botao) && this.ponteiroNaFila()
      this.itemPressionado = null
      if (valido && this.estado && this.estado.fila.situacao === 'pronta') {
        this.chamar('PularNaFila', new GLib.Variant('(i)', [indice]))
      }
      return Clutter.EVENT_PROPAGATE
    })
    return botao
  }

  itemVisivel(item) {
    const [, topo] = this.filaRolagem.get_transformed_position()
    const [, alto] = item.get_transformed_position()
    const dentro = (valor) => valor >= topo - 1 && valor <= topo + this.filaRolagem.height + 1
    return dentro(alto) && dentro(alto + item.height)
  }

  ponteiroNaFila() {
    const [, topo] = this.filaRolagem.get_transformed_position()
    const [, ponteiroY] = global.get_pointer()
    return ponteiroY >= topo && ponteiroY <= topo + this.filaRolagem.height
  }

  atualizarItensClicaveis() {
    this.filaLista.get_children().forEach((item) => {
      item.reactive = this.itemVisivel(item)
    })
  }

  desenharFila(fila, opcoes) {
    const vazia = fila.situacao === 'pronta' && !fila.itens.length
    const textos = { carregando: 'Carregando a fila…', aviso: fila.aviso, vazia: 'Carregando a fila…' }
    const aviso = vazia ? 'A fila está vazia' : textos[fila.situacao] || 'Clique para pular até a música'
    this.filaAviso.set_text(aviso)
    this.filaAviso.clutter_text.line_wrap = true
    this.filaRolagem.visible = fila.itens.length > 0 && opcoes.itensDaFila > 0
    const itens = fila.itens.slice(0, opcoes.itensDaFila)
    const assinatura = JSON.stringify([itens, opcoes.capasNaFila])
    if (assinatura === this.filaDesenhada) {
      return
    }
    this.filaDesenhada = assinatura
    this.filaLista.destroy_all_children()
    itens.forEach((item, indice) =>
      this.filaLista.add(this.criarItemDaFila(item, indice, opcoes.capasNaFila), { x_fill: true }),
    )
    GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
      this.atualizarItensClicaveis()
      return GLib.SOURCE_REMOVE
    })
  }

  montarAbaMostrar(aba) {
    aba.add(rotulo('cxl-apagado', 'Clique para ligar ou desligar'))
    const botoes = this.criarFileira(aba, MENU_CHAVES, 3, (chave) => {
      if (this.estado) {
        this.enviarPreferencia(chave, !this.estado.opcoes[chave])
      }
    })
    this.marcadores.push((atuais) => this.marcar(botoes, (chave) => atuais[chave]))
    aba.add(rotulo('cxl-apagado', 'Linha de baixo (tradução ou pronúncia)'))
    this.criarPasso(aba, 'Tamanho', (atuais) => (atuais.tamanhoEmbaixo ? `${atuais.tamanhoEmbaixo} px` : 'auto'), (direcao) =>
      this.mudarTamanho('tamanhoEmbaixo', direcao),
    )
    this.criarEscolha(aba, 'Cor da linha de baixo', 'corEmbaixo', MENU_COR_EMBAIXO, 4)
  }

  montarAbaAparencia(aba) {
    const emPixels = (chave) => (atuais) => (atuais[chave] ? `${atuais[chave]} px` : 'auto')
    this.criarPasso(aba, 'Letra', emPixels('tamanhoFonte'), (direcao) => this.mudarTamanho('tamanhoFonte', direcao))
    this.criarPasso(aba, 'Próxima', emPixels('tamanhoProxima'), (direcao) =>
      this.mudarTamanho('tamanhoProxima', direcao),
    )
    this.criarPasso(aba, 'Largura', emPixels('larguraPx'), (direcao) => this.mudarLargura(direcao))
    this.criarEscolha(aba, 'Largura quando está em auto', 'larguraBarra', MENU_LARGURA, 3)
    this.criarEscolha(aba, 'Cor do destaque', 'corDestaque', MENU_COR, 3)
    this.criarEscolha(aba, 'Alinhamento', 'alinhamento', MENU_ALINHAMENTO, 3)
    this.criarEscolha(aba, 'Quando a linha não cabe', 'textoLongo', MENU_TEXTO_LONGO, 3)
    this.criarEscolha(aba, 'Troca de linha', 'animacao', MENU_ANIMACAO, 3)
  }

  montarAbaPosicoes(aba) {
    aba.add(rotulo('cxl-apagado', 'Em que lado da barra fica cada peça'))
    MENU_POSICOES.forEach(([chave, titulo]) => {
      const linha = new St.BoxLayout({ style_class: 'cxl-fileira' })
      linha.add(rotulo('cxl-passo-titulo', titulo), { y_align: St.Align.MIDDLE, y_fill: false })
      const botoes = this.criarFileira(linha, MENU_LADOS, 2, (valor) => this.enviarPreferencia(chave, valor))
      aba.add(linha)
      this.marcadores.push((atuais) => this.marcar(botoes, (valor) => atuais[chave] === valor))
    })
    this.criarEscolha(aba, 'Ctrl + clique no applet', 'acaoCtrlClique', MENU_ACOES, 4)
    this.criarEscolha(aba, 'Clique do meio no applet', 'acaoCliqueMeio', MENU_ACOES, 4)
    this.criarEscolha(aba, 'Cantos do fundo', 'arredondamento', MENU_CANTOS, 3)
  }

  marcar(botoes, escolhido) {
    botoes.forEach(([valor, botao]) => {
      if (escolhido(valor)) {
        botao.add_style_pseudo_class('checked')
        return
      }
      botao.remove_style_pseudo_class('checked')
    })
  }

  acompanharMenu(aberto) {
    this.ligarRelogio('menu', aberto, 1000, () => this.atualizar())
    if (aberto) {
      this.atualizar()
    }
  }

  atualizar() {
    this.chamar('PedirVolume')
    this.chamar('Obter', null, (resposta) => this.receber(resposta[0]))
  }

  desenharMenu(estado) {
    const arquivo = estado.capa || `${this.pasta}/icones/${estado.player}.svg`
    this.capaGrande.set_gicon(new Gio.FileIcon({ file: Gio.File.new_for_path(arquivo) }))
    this.menuTitulo.set_text(estado.titulo || 'Nada tocando')
    this.menuArtista.set_text(estado.artista)
    this.menuStatus.set_text(estado.status)
    this.menuDuracao.set_text(formatarContagem(estado.duracaoMs))
    if (!this.arrastando) {
      this.menuPosicao.set_text(formatarContagem(estado.posicaoMs))
      this.barraDoTempo.setValue(estado.duracaoMs > 0 ? Math.min(1, estado.posicaoMs / estado.duracaoMs) : 0)
    }
    const tocar = estado.tocando ? 'media-playback-pause-symbolic' : 'media-playback-start-symbolic'
    this.imagensTocar.forEach((imagem) => imagem.set_icon_name(tocar))
    this.desenharLinhas(estado)
    this.desenharFila(estado.fila, estado.opcoes)
    this.desenharVolume(estado.volume)
    this.pedirFila(estado)
    this.marcadores.forEach((marcador) => marcador(estado.opcoes))
    const segundos = (estado.ajusteMs / 1000).toFixed(1).replace('.', ',')
    this.menuSincronia.set_text(`Sincronia desta música: ${estado.ajusteMs > 0 ? '+' : ''}${segundos} s`)
    this.menuRitmo.set_text(descreverRitmo(estado))
  }

  controlar(acao) {
    this.chamar('Controlar', new GLib.Variant('(s)', [acao]))
  }

  ajustarRitmo(permil) {
    this.chamar('AjustarRitmo', new GLib.Variant('(i)', [permil]))
  }

  ajustarSincronia(milissegundos) {
    this.chamar('AjustarSincronia', new GLib.Variant('(i)', [milissegundos]))
  }

  rolar(evento) {
    const direcao = evento.get_scroll_direction()
    const sentidos = { [Clutter.ScrollDirection.UP]: 1, [Clutter.ScrollDirection.DOWN]: -1 }
    const sentido = sentidos[direcao]
    if (!sentido) {
      return Clutter.EVENT_STOP
    }
    if (evento.get_state() & Clutter.ModifierType.CONTROL_MASK) {
      this.ajustarVolume(sentido * PASSO_VOLUME)
      return Clutter.EVENT_STOP
    }
    if (evento.get_state() & Clutter.ModifierType.SHIFT_MASK) {
      this.ajustarRitmo(sentido * PASSO_RITMO_PERMIL)
      return Clutter.EVENT_STOP
    }
    this.ajustarSincronia(sentido * PASSO_SINCRONIA_MS)
    return Clutter.EVENT_STOP
  }

  ajustarVolume(passo) {
    this.chamar('AjustarVolume', new GLib.Variant('(i)', [passo]), () =>
      this.chamar('Obter', null, (resposta) => {
        this.receber(resposta[0])
        this._applet_tooltip.show()
      }),
    )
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
    this.trilhoLinha.visible = false
    this.trilhoMusica.visible = false
    this.pilula.set_style_class_name('cxl-pilula')
    this.pilula.set_width(-1)
    this.definirIcone('cinza')
    this.coluna.visible = true
    this.coluna.set_width(-1)
    this.principal.set_width(-1)
    this.escrever(this.principal, 'cxl-erro', 'serviço parado', this.tamanhos().principal)
    this.set_applet_tooltip('systemctl --user restart cirqueirax-letra-painel')
    this.menuTitulo.set_text('Serviço parado')
    this.menuStatus.set_text('systemctl --user restart cirqueirax-letra-painel')
  }

  on_applet_clicked(evento) {
    if (evento && evento.get_state() & Clutter.ModifierType.CONTROL_MASK) {
      this.executarAcaoDoMouse('acaoCtrlClique')
      return
    }
    this.menu.toggle()
  }

  on_applet_middle_clicked() {
    this.executarAcaoDoMouse('acaoCliqueMeio')
  }

  executarAcaoDoMouse(chave) {
    const escolhida = this.estado ? this.estado.opcoes[chave] : 'pausar'
    if (ACOES_DO_MOUSE[escolhida]) {
      this.controlar(ACOES_DO_MOUSE[escolhida])
    }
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
