from __future__ import annotations

import re
from dataclasses import dataclass

from jeepney import DBusAddress, new_method_call
from jeepney.bus_messages import message_bus
from jeepney.wrappers import DBusErrorResponse, unwrap_msg

PREFIXO_MPRIS = "org.mpris.MediaPlayer2."
CAMINHO_MPRIS = "/org/mpris/MediaPlayer2"
INTERFACE_PLAYER = "org.mpris.MediaPlayer2.Player"
INTERFACE_PROPRIEDADES = "org.freedesktop.DBus.Properties"
TEMPO_LIMITE_SEGUNDOS = 1.0
ACOES = ("PlayPause", "Next", "Previous")
NAVEGADORES = ("chrom", "firefox", "brave", "edge", "vivaldi", "opera", "plasma-browser-integration")
PADRAO_SPOTIFY = re.compile(r"(?:spotify[:/]|/com/spotify/|open\.spotify\.com/(?:intl-\w+/)?)track[:/]([A-Za-z0-9]{10,40})")
PADRAO_YOUTUBE = re.compile(r"(?:youtube\.com/watch\?(?:[^#]*&)?v=|youtu\.be/)([A-Za-z0-9_-]{11})")
PADRAO_ARTISTA_NO_TITULO = re.compile(r"^(.{1,120}?)\s+[-–—]\s+(.{1,200})$")


@dataclass
class Leitura:
    player: str
    situacao: str
    titulo: str
    artista: str
    album: str
    duracao_ms: int
    posicao_ms: int
    codigo_faixa: str | None
    capa_url: str = ""
    url: str = ""
    identificador: str = ""

    @property
    def tocando(self) -> bool:
        return self.situacao == "Playing"

    @property
    def chave(self) -> str:
        return self.codigo_faixa or f"{self.titulo}|{self.artista}".lower()


def codigo_da_faixa(identificador: str, url: str) -> str | None:
    for texto in (identificador, url):
        spotify = PADRAO_SPOTIFY.search(texto)
        if spotify:
            return spotify.group(1)
    youtube = PADRAO_YOUTUBE.search(url)
    return f"yt:{youtube.group(1)}" if youtube else None


def montar_leitura(player: str, propriedades: dict) -> Leitura | None:
    metadados = {chave: valor[1] for chave, valor in propriedades.get("Metadata", ("a{sv}", {}))[1].items()}
    titulo = str(metadados.get("xesam:title") or "").strip()
    artistas = metadados.get("xesam:artist") or []
    artista = ", ".join(artistas) if isinstance(artistas, list) else str(artistas)
    identificador = str(metadados.get("mpris:trackid") or "")
    if not titulo or "/ad/" in identificador or "spotify:ad:" in identificador:
        return None
    if not artista.strip():
        separado = PADRAO_ARTISTA_NO_TITULO.match(titulo)
        if not separado:
            return None
        artista, titulo = separado.group(1), separado.group(2)
    return Leitura(
        player=player,
        situacao=str(propriedades.get("PlaybackStatus", ("s", "Stopped"))[1]),
        titulo=titulo[:255],
        artista=artista.strip()[:255],
        album=str(metadados.get("xesam:album") or "")[:255],
        duracao_ms=max(0, int(metadados.get("mpris:length") or 0) // 1000),
        posicao_ms=max(0, int(propriedades.get("Position", ("x", 0))[1]) // 1000),
        codigo_faixa=codigo_da_faixa(identificador, str(metadados.get("xesam:url") or "")),
        capa_url=str(metadados.get("mpris:artUrl") or ""),
        url=str(metadados.get("xesam:url") or ""),
        identificador=identificador,
    )


def fonte(leitura: Leitura) -> str:
    nome = leitura.player[len(PREFIXO_MPRIS):].lower()
    if "spotify" in nome or "spotify.com" in leitura.url:
        return "spotify"
    if "youtube" in nome or "youtube.com" in leitura.url or "youtu.be" in leitura.url:
        return "youtube"
    return "outro"


def origem_do_pedido(leitura: Leitura) -> str:
    url = leitura.url.lower()
    if ("youtube.com" in url and "music.youtube.com" not in url) or "youtu.be" in url:
        return "video"
    nome = leitura.player[len(PREFIXO_MPRIS):].lower()
    if not url and any(navegador in nome for navegador in NAVEGADORES):
        return "navegador"
    return "outro"


def aceita(player: str, preferencia: str) -> bool:
    nome = player[len(PREFIXO_MPRIS):].lower()
    if preferencia == "auto":
        return True
    if preferencia == "navegador":
        return any(navegador in nome for navegador in NAVEGADORES)
    return preferencia.lower() in nome


class LeitorMpris:
    def __init__(self, conexao):
        self.conexao = conexao
        self.inicios: dict[str, int] = {}
        self.contador = 0
        self.ultimo: str | None = None

    def ler(self, preferencia: str) -> Leitura | None:
        leituras = [leitura for leitura in map(self._ler_player, self._players(preferencia)) if leitura]
        self._registrar_inicios(leituras)
        escolhida = self._escolher(leituras)
        self.ultimo = escolhida.player if escolhida else self.ultimo
        return escolhida

    def controlar(self, player: str, acao: str) -> None:
        if acao in ACOES:
            self._chamar_player(player, acao)

    def processo(self, player: str) -> int | None:
        try:
            resposta = self.conexao.send_and_get_reply(
                new_method_call(message_bus, "GetConnectionUnixProcessID", "s", (player,)), timeout=TEMPO_LIMITE_SEGUNDOS
            )
            return int(unwrap_msg(resposta)[0])
        except (DBusErrorResponse, TimeoutError, ValueError, TypeError):
            return None

    def posicionar(self, player: str, identificador: str, posicao_ms: int) -> None:
        if identificador.startswith("/"):
            self._chamar_player(player, "SetPosition", "ox", (identificador, posicao_ms * 1000))

    def deslocar(self, player: str, diferenca_ms: int) -> None:
        self._chamar_player(player, "Seek", "x", (diferenca_ms * 1000,))

    def _chamar_player(self, player: str, metodo: str, assinatura: str | None = None, corpo: tuple = ()) -> None:
        endereco = DBusAddress(CAMINHO_MPRIS, bus_name=player, interface=INTERFACE_PLAYER)
        try:
            self.conexao.send_and_get_reply(
                new_method_call(endereco, metodo, assinatura, corpo), timeout=TEMPO_LIMITE_SEGUNDOS
            )
        except (DBusErrorResponse, TimeoutError):
            return

    def _players(self, preferencia: str) -> list[str]:
        resposta = self.conexao.send_and_get_reply(message_bus.ListNames(), timeout=TEMPO_LIMITE_SEGUNDOS)
        return [nome for nome in resposta.body[0] if nome.startswith(PREFIXO_MPRIS) and aceita(nome, preferencia)]

    def _ler_player(self, player: str) -> Leitura | None:
        endereco = DBusAddress(CAMINHO_MPRIS, bus_name=player, interface=INTERFACE_PROPRIEDADES)
        try:
            resposta = self.conexao.send_and_get_reply(
                new_method_call(endereco, "GetAll", "s", (INTERFACE_PLAYER,)), timeout=TEMPO_LIMITE_SEGUNDOS
            )
            return montar_leitura(player, unwrap_msg(resposta)[0])
        except (DBusErrorResponse, TimeoutError, ValueError, TypeError, KeyError):
            return None

    def _registrar_inicios(self, leituras: list[Leitura]) -> None:
        tocando = {leitura.player for leitura in leituras if leitura.tocando}
        self.inicios = {player: ordem for player, ordem in self.inicios.items() if player in tocando}
        for player in sorted(tocando - set(self.inicios)):
            self.contador += 1
            self.inicios[player] = self.contador

    def _escolher(self, leituras: list[Leitura]) -> Leitura | None:
        tocando = [leitura for leitura in leituras if leitura.tocando]
        if tocando:
            return max(tocando, key=lambda leitura: self.inicios.get(leitura.player, 0))
        pausadas = [leitura for leitura in leituras if leitura.situacao == "Paused"]
        anterior = [leitura for leitura in pausadas if leitura.player == self.ultimo]
        return (anterior or pausadas or [None])[0]
