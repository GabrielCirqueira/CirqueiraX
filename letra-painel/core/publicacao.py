from __future__ import annotations

from jeepney import DBusAddress, HeaderFields, MessageType, new_error, new_method_return, new_signal
from jeepney.bus_messages import message_bus
from jeepney.io.blocking import open_dbus_connection

NOME_BARRAMENTO = "com.cirqueirax.LetraPainel"
CAMINHO = "/com/cirqueirax/LetraPainel"
INTERFACE = "com.cirqueirax.LetraPainel"
NAO_ENTRAR_NA_FILA = 4
DONO_PRINCIPAL = 1
ASSINATURAS = {
    "Obter": "",
    "DefinirPreferencia": "ss",
    "AjustarSincronia": "i",
    "ZerarSincronia": "",
    "AjustarRitmo": "i",
    "ZerarRitmo": "",
    "Traduzir": "",
    "RecarregarLetra": "",
    "Controlar": "s",
    "Posicionar": "i",
    "PedirFila": "",
    "PularNaFila": "i",
    "PedirVolume": "",
    "DefinirVolume": "i",
    "AjustarVolume": "i",
    "Silenciar": "",
}
INTROSPECCAO = f"""<node>
  <interface name="{INTERFACE}">
    <method name="Obter"><arg type="s" direction="out"/></method>
    <method name="DefinirPreferencia"><arg type="s" direction="in"/><arg type="s" direction="in"/></method>
    <method name="AjustarSincronia"><arg type="i" direction="in"/></method>
    <method name="ZerarSincronia"/>
    <method name="AjustarRitmo"><arg type="i" direction="in"/></method>
    <method name="ZerarRitmo"/>
    <method name="Traduzir"/>
    <method name="RecarregarLetra"/>
    <method name="Controlar"><arg type="s" direction="in"/></method>
    <method name="Posicionar"><arg type="i" direction="in"/></method>
    <method name="PedirFila"/>
    <method name="PularNaFila"><arg type="i" direction="in"/></method>
    <method name="PedirVolume"/>
    <method name="DefinirVolume"><arg type="i" direction="in"/></method>
    <method name="AjustarVolume"><arg type="i" direction="in"/></method>
    <method name="Silenciar"/>
    <signal name="Mudou"><arg type="s"/></signal>
  </interface>
</node>"""


class JaEstaRodando(Exception):
    pass


class Publicador:
    def __init__(self):
        self.conexao = open_dbus_connection(bus="SESSION")
        resposta = self.conexao.send_and_get_reply(message_bus.RequestName(NOME_BARRAMENTO, NAO_ENTRAR_NA_FILA))
        if resposta.body[0] != DONO_PRINCIPAL:
            raise JaEstaRodando()
        self.emissor = DBusAddress(CAMINHO, interface=INTERFACE)

    def anunciar(self, estado_json: str) -> None:
        self.conexao.send(new_signal(self.emissor, "Mudou", "s", (estado_json,)))

    def atender(self, tratador, espera_segundos: float) -> None:
        try:
            mensagem = self.conexao.receive(timeout=espera_segundos)
        except TimeoutError:
            return
        if mensagem.header.message_type != MessageType.method_call:
            return
        campos = mensagem.header.fields
        metodo = campos.get(HeaderFields.member)
        if metodo == "Introspect":
            self.conexao.send(new_method_return(mensagem, "s", (INTROSPECCAO,)))
            return
        if ASSINATURAS.get(metodo) != campos.get(HeaderFields.signature, ""):
            self.conexao.send(new_error(mensagem, "org.freedesktop.DBus.Error.UnknownMethod"))
            return
        resultado = tratador(metodo, mensagem.body)
        if resultado is None:
            self.conexao.send(new_method_return(mensagem))
            return
        self.conexao.send(new_method_return(mensagem, "s", (resultado,)))
