from __future__ import annotations

import json
import signal
import time
from concurrent.futures import Future, ThreadPoolExecutor

from jeepney.io.blocking import open_dbus_connection

from . import cache, capa, config, formatacao, mpris, quadro, sincronia
from .cliente import Cliente, PedidoRecusado, SemConexao, TokenRecusado
from .comandos import FILA_VAZIA, Comandos
from .mpris import PREFIXO_MPRIS, Leitura, LeitorMpris
from .preferencias import CHAVES_DA_MAQUINA, Preferencias, valor_valido
from .publicacao import Publicador
from .volume import INDISPONIVEL, Volume

PASSO_SEGUNDOS = 0.1
INTERVALO_LEITURA_SEGUNDOS = 0.5
ESPERA_TROCA_SEGUNDOS = 0.8
INTERVALO_PREFERENCIAS_SEGUNDOS = 60
INTERVALO_NOVA_TENTATIVA_SEGUNDOS = 15
INTERVALO_TOKEN_RECUSADO_SEGUNDOS = 60
INTERVALO_CORRECAO_SEGUNDOS = 2
VALIDADE_AVISO_VOLUME_SEGUNDOS = 2
METODOS_DE_VOLUME = ("PedirVolume", "DefinirVolume", "AjustarVolume", "Silenciar")


class Servico:
    def __init__(self):
        self.preferencias = Preferencias()
        self.publicador = Publicador()
        self.leitor = LeitorMpris(open_dbus_connection(bus="SESSION"))
        self.comandos = Comandos(self.leitor)
        self.volume = Volume()
        self.executor = ThreadPoolExecutor(max_workers=2)
        self.executor_preferencias = ThreadPoolExecutor(max_workers=1)
        self.cliente = Cliente(*config.carregar_credenciais())
        self.relogio = sincronia.Relogio()
        self.leitura: Leitura | None = None
        self.faixa: str | None = None
        self.letra: dict | None = None
        self.pedido: tuple[str, Future] | None = None
        self.pedido_preferencias: Future | None = None
        self.traducao_pedida: str | None = None
        self.erro: str | None = None
        self.buscar_em: float | None = None
        self.proxima_leitura = 0.0
        self.proximas_preferencias = 0.0
        self.publicado = ""
        self.proxima_correcao = 0.0
        self.capa_url = ""
        self.capa_arquivo = ""
        self.pedido_capa: tuple[str, Future] | None = None
        self.ativo = True

    def rodar(self) -> None:
        signal.signal(signal.SIGTERM, self._parar)
        signal.signal(signal.SIGINT, self._parar)
        while self.ativo:
            agora = time.monotonic()
            self._ler_player(agora)
            self._andar_comandos(agora)
            self._atualizar_preferencias(agora)
            self._buscar_letra(agora)
            self._receber_letra(agora)
            self._atualizar_capa()
            self._publicar(agora)
            self.publicador.atender(self._tratar, PASSO_SEGUNDOS)
        self.comandos.silencio.devolver()
        self.executor.shutdown(wait=False)
        self.executor_preferencias.shutdown(wait=False)
        self.comandos.executor.shutdown(wait=False)

    def _andar_comandos(self, agora: float) -> None:
        self.comandos.andar(self.cliente, self.leitura, self.relogio.posicao_ms(agora), agora)

    def _parar(self, *_args) -> None:
        self.ativo = False

    def _ler_player(self, agora: float) -> None:
        if agora < self.proxima_leitura:
            return
        self.proxima_leitura = agora + INTERVALO_LEITURA_SEGUNDOS
        self.leitura = self.leitor.ler(self.preferencias.atuais()["player"])
        if self.leitura is None:
            self.faixa = None
            self.letra = None
            return
        if self.leitura.chave != self.faixa:
            self._trocar_faixa(agora)
        self.relogio.atualizar(self.leitura.posicao_ms, self.leitura.tocando, time.monotonic())

    def _trocar_faixa(self, agora: float) -> None:
        self.faixa = self.leitura.chave
        self.volume.limpar()
        self.relogio.reiniciar()
        self.letra = cache.carregar(self.faixa)
        self.erro = None
        self.traducao_pedida = None
        self.buscar_em = agora + ESPERA_TROCA_SEGUNDOS

    def _buscar_letra(self, agora: float) -> None:
        if self.leitura is None or self.buscar_em is None or agora < self.buscar_em or self.pedido:
            return
        self.buscar_em = None
        parametros = {
            "codigoFaixa": self.leitura.codigo_faixa,
            "titulo": self.leitura.titulo,
            "artista": self.leitura.artista,
            "album": self.leitura.album,
            "duracaoMs": self.leitura.duracao_ms,
            "origem": "video" if mpris.video_comum(self.leitura) else "outro",
        }
        self.pedido = (self.faixa, self.executor.submit(self.cliente.letra, parametros))

    def _receber_letra(self, agora: float) -> None:
        if not self.pedido or not self.pedido[1].done():
            self._pedir_traducao()
            return
        faixa, futuro = self.pedido
        self.pedido = None
        try:
            letra = futuro.result()
        except TokenRecusado:
            self._falhar(faixa, "token", agora + INTERVALO_TOKEN_RECUSADO_SEGUNDOS)
            return
        except SemConexao:
            self._falhar(faixa, "conexao", agora + INTERVALO_NOVA_TENTATIVA_SEGUNDOS)
            return
        except PedidoRecusado:
            self._falhar(faixa, "pedido", None)
            return
        cache.salvar(faixa, letra)
        if faixa == self.faixa:
            self.letra = letra
            self.erro = None

    def _falhar(self, faixa: str, motivo: str, nova_tentativa: float | None) -> None:
        if faixa != self.faixa:
            return
        self.erro = motivo
        self.buscar_em = nova_tentativa
        if motivo == "token":
            self.cliente = Cliente(*config.carregar_credenciais())

    def _pedir_traducao(self, forcar: bool = False) -> None:
        letra = self.letra
        if self.pedido or not letra or letra.get("traduzida") or letra.get("idiomaPrincipal") == "pt":
            return
        atuais = self.preferencias.atuais()
        quer = forcar or atuais["traducaoAbaixo"] or atuais["pronunciaIngles"] in MODOS_COM_TRADUCAO
        if not quer or not letra.get("linhas") or (self.traducao_pedida == letra["uuid"] and not forcar):
            return
        self.traducao_pedida = letra["uuid"]
        self.pedido = (self.faixa, self.executor.submit(self.cliente.traducao, letra["uuid"]))

    def _atualizar_preferencias(self, agora: float) -> None:
        if self.pedido_preferencias and self.pedido_preferencias.done():
            futuro, self.pedido_preferencias = self.pedido_preferencias, None
            if futuro.exception() is None:
                self.preferencias.receber_da_conta(futuro.result())
        if agora < self.proximas_preferencias or self.pedido_preferencias:
            return
        self.proximas_preferencias = agora + INTERVALO_PREFERENCIAS_SEGUNDOS
        self.pedido_preferencias = self.executor_preferencias.submit(self.cliente.preferencias)

    def _definir_preferencia(self, chave: str, valor_json: str) -> None:
        try:
            valor = json.loads(valor_json)
        except ValueError:
            return
        if not valor_valido(chave, valor) or self.preferencias.atuais()[chave] == valor:
            return
        if chave in CHAVES_DA_MAQUINA:
            self.preferencias.definir_na_maquina(chave, valor)
            self.proxima_leitura = 0.0
            return
        self.preferencias.definir_localmente_na_conta(chave, valor)
        self.pedido_preferencias = self.executor_preferencias.submit(self.cliente.salvar_preferencias, {chave: valor})

    def _tratar(self, metodo: str, argumentos: tuple):
        if metodo == "Obter":
            return json.dumps(self._estado(time.monotonic()), ensure_ascii=False)
        if metodo == "DefinirPreferencia":
            self._definir_preferencia(*argumentos)
        if metodo == "AjustarSincronia" and self.faixa:
            self.preferencias.ajustar(self.faixa, self.preferencias.ajuste(self.faixa) + argumentos[0])
        if metodo == "ZerarSincronia" and self.faixa:
            self.preferencias.ajustar(self.faixa, None)
        if metodo == "AjustarRitmo" and self.faixa:
            self.preferencias.ajustar_ritmo(self.faixa, self.preferencias.ajuste_ritmo(self.faixa) + argumentos[0])
        if metodo == "ZerarRitmo" and self.faixa:
            self.preferencias.ajustar_ritmo(self.faixa, None)
        if metodo == "Controlar" and self.leitura:
            self.comandos.cancelar_salto()
            self.leitor.controlar(self.leitura.player, argumentos[0])
            self.proxima_leitura = 0.0
        if metodo == "Posicionar" and self.leitura:
            self.comandos.cancelar_salto()
            self.comandos.posicionar(self.leitura, argumentos[0])
            self.proxima_leitura = 0.0
        if metodo == "PedirFila" and self.leitura:
            self.comandos.pedir_fila(self.cliente, self.leitura)
        if metodo == "PularNaFila" and self.leitura:
            self.comandos.pular(self.cliente, self.leitura, argumentos[0])
        if metodo in METODOS_DE_VOLUME and self.leitura:
            self._tratar_volume(metodo, argumentos)
        if metodo == "Traduzir":
            self._pedir_traducao(forcar=True)
        if metodo == "RecarregarLetra" and self.faixa:
            self.cliente = Cliente(*config.carregar_credenciais())
            self.buscar_em = 0.0
            self.proximas_preferencias = 0.0
        return None

    def _tratar_volume(self, metodo: str, argumentos: tuple) -> None:
        self.volume.ler(self.leitura.player, self.leitor.processo(self.leitura.player))
        if metodo == "DefinirVolume":
            self.volume.definir(argumentos[0])
        if metodo == "Silenciar":
            self.volume.silenciar()
        if metodo != "AjustarVolume":
            return
        self.volume.definir(self.volume.atual["nivel"] + argumentos[0])
        atual = self.volume.atual
        texto = f"Volume {atual['nivel']}%" if atual["disponivel"] else atual["motivo"]
        self.comandos.avisar(texto, VALIDADE_AVISO_VOLUME_SEGUNDOS)

    def _atualizar_capa(self) -> None:
        url = self.leitura.capa_url if self.leitura else ""
        if url != self.capa_url:
            self.capa_url = url
            self.capa_arquivo = ""
            self.pedido_capa = (url, self.executor.submit(capa.obter, url)) if url else None
        if not self.pedido_capa or not self.pedido_capa[1].done():
            return
        pedida, futuro = self.pedido_capa
        self.pedido_capa = None
        if pedida == self.capa_url and futuro.exception() is None:
            self.capa_arquivo = futuro.result()

    def _publicar(self, agora: float) -> None:
        estado = self._estado(agora)
        estavel = {chave: valor for chave, valor in estado.items() if chave not in CHAVES_VOLATEIS}
        assinatura = json.dumps([estavel, self.relogio.instante], ensure_ascii=False)
        corrigir = estado["tocando"] and agora >= self.proxima_correcao
        if assinatura == self.publicado and not corrigir:
            return
        self.publicado = assinatura
        self.proxima_correcao = agora + INTERVALO_CORRECAO_SEGUNDOS
        self.publicador.anunciar(json.dumps(estado, ensure_ascii=False))

    def _estado(self, agora: float) -> dict:
        preferencias = self.preferencias.atuais()
        leitura = self.leitura
        estado = {**ESTADO_VAZIO, "opcoes": preferencias, "posicaoLidaEm": time.time()}
        if leitura is None:
            if not self.cliente.token:
                estado.update(estado="erro", erro="token")
            estado["status"] = STATUS[estado["erro"] or "nada"]
            estado["dica"] = estado["status"]
            return self._com_texto(estado)
        musica = f"{leitura.titulo} — {leitura.artista}" if leitura.artista else leitura.titulo
        estado.update(
            musica=musica,
            titulo=leitura.titulo,
            artista=leitura.artista,
            player=mpris.fonte(leitura),
            capa=self.capa_arquivo,
            tocando=leitura.tocando,
            posicaoMs=self.relogio.posicao_ms(agora),
            duracaoMs=leitura.duracao_ms,
            ajusteMs=self.preferencias.ajuste(self.faixa),
            **self._dados_de_ritmo(leitura),
            fila=self.comandos.fila,
            volume=self.volume.atual,
        )
        estado.update(self._quadro(estado, preferencias))
        original = estado.pop("original", None)
        pronuncia = quadro.pronuncia_da_linha(original, preferencias) if original else ""
        aviso = STATUS.get(estado["erro"], "") if estado["erro"] else self.comandos.aviso_atual(agora)
        estado["status"] = aviso or self._status(estado)
        estado["dica"] = formatacao.dica(original, musica, preferencias, pronuncia, aviso, estado["letraSimples"])
        if not leitura.tocando and estado["estado"] not in ("erro", "buscando"):
            estado.update(estado="pausado", proxima=None)
        return self._com_texto(estado)

    def _dados_de_ritmo(self, leitura: Leitura) -> dict:
        automatico = sincronia.ritmo_da_versao(self.letra, leitura.duracao_ms)
        ajuste = self.preferencias.ajuste_ritmo(self.faixa)
        versao = (self.letra or {}).get("versaoAlterada")
        return {
            "ritmo": sincronia.ritmo_efetivo(automatico, ajuste),
            "ritmoAutomatico": automatico,
            "ajusteRitmoPermil": ajuste,
            "versaoAlterada": versao if versao in sincronia.VERSOES_ALTERADAS else None,
        }

    def _com_texto(self, estado: dict) -> dict:
        return {**estado, "texto": formatacao.texto_simples(estado)}

    def _status(self, estado: dict) -> str:
        idioma = IDIOMAS.get(estado["idiomaMusica"], "")
        player = self.leitura.player[len(PREFIXO_MPRIS):].split(".")[0].capitalize()
        sem_letra = STATUS["soTexto"] if estado["letraSimples"] else STATUS["semLetra"]
        situacao = {"buscando": STATUS["buscando"], "semLetra": sem_letra}.get(estado["estado"], idioma)
        return " · ".join(parte for parte in (situacao, f"lendo {player}") if parte)

    def _quadro(self, estado: dict, preferencias: dict) -> dict:
        letra = self.letra
        if self.erro == "token":
            return {"estado": "erro", "erro": "token"}
        if letra is None:
            erro = {"conexao": "rede", "pedido": "servidor"}.get(self.erro)
            return {"estado": "erro", "erro": erro} if erro else {"estado": "buscando"}
        idioma = quadro.idioma_da_musica(letra)
        if preferencias["outrosIdiomas"] == "esconder" and letra.get("idiomaPrincipal") != "en":
            return {"estado": "escondida", "idiomaMusica": idioma}
        sem_letra = {"estado": "semLetra", "idiomaMusica": idioma, "rotuloSemLetra": "sem letra"}
        if letra.get("situacao") == "instrumental":
            return {**sem_letra, "rotuloSemLetra": "instrumental"}
        if letra.get("situacao") == "simples":
            texto = quadro.texto_sem_tempo(letra, preferencias)
            return {**sem_letra, "rotuloSemLetra": "só texto", "letraSimples": texto} if texto else sem_letra
        if letra.get("situacao") != "sincronizada":
            return sem_letra
        alvo = int(estado["posicaoMs"] * estado["ritmo"]) + int(preferencias["antecipacaoMs"]) + estado["ajusteMs"]
        montado = quadro.montar(letra.get("linhas") or [], alvo, estado["duracaoMs"], preferencias)
        return sem_letra if montado is None else {**montado, "idiomaMusica": idioma}


MODOS_COM_TRADUCAO = ("traducao", "traducaoEmbaixo", "alternar")
CHAVES_VOLATEIS = ("posicaoMs", "posicaoLidaEm", "texto")
ESTADO_VAZIO = {
    "estado": "nada",
    "erro": None,
    "status": "",
    "dica": "",
    "musica": "",
    "titulo": "",
    "artista": "",
    "player": "outro",
    "capa": "",
    "vizinhas": [],
    "fila": FILA_VAZIA,
    "volume": INDISPONIVEL,
    "idiomaMusica": "outro",
    "rotuloSemLetra": "",
    "letraSimples": [],
    "tocando": False,
    "posicaoMs": 0,
    "duracaoMs": 0,
    "ajusteMs": 0,
    "ritmo": 1.0,
    "ritmoAutomatico": 1.0,
    "ajusteRitmoPermil": 0,
    "versaoAlterada": None,
    "inicioPrimeiraLinhaMs": 0,
    "linha": None,
    "trecho": None,
    "proxima": None,
}
IDIOMAS = {"en": "Inglês", "pt": "Português", "misto": "Inglês e português"}
STATUS = {
    "nada": "Nenhum player tocando",
    "token": "Token recusado: rode o instalador de novo com um token novo",
    "rede": "Sem conexão com o servidor",
    "servidor": "O servidor recusou o pedido desta música",
    "buscando": "Buscando a letra",
    "semLetra": "Sem letra sincronizada",
    "soTexto": "Só texto: sem tempo para acompanhar a música",
}
