from __future__ import annotations

import time
from concurrent.futures import Future, ThreadPoolExecutor

from . import capa, mpris
from .cliente import ErroCliente, SemConexao, TokenRecusado

ESPERA_CONFERIR_SEGUNDOS = 1.2
TOLERANCIA_MS = 3000
FOLGA_DO_FIM_MS = 1500
VALIDADE_FILA_SEGUNDOS = 20
ESPERA_ATRASO_FILA_SEGUNDOS = 1.2
ESPERA_PULO_SEGUNDOS = 2.0
VALIDADE_AVISO_SEGUNDOS = 8
MAXIMO_FILA = 20
FILA_VAZIA = {"situacao": "vazia", "aviso": "", "itens": []}


def mensagem_de_erro(erro: Exception) -> str:
    if isinstance(erro, TokenRecusado):
        return "Token recusado: rode o instalador de novo"
    if isinstance(erro, SemConexao):
        return "Sem conexão com o servidor"
    return "O servidor recusou o pedido"


def baixar_fila(cliente, codigo_atual: str | None) -> dict:
    fila = cliente.fila()
    if not fila.get("aviso") and codigo_atual and fila.get("codigoAtual") != codigo_atual:
        time.sleep(ESPERA_ATRASO_FILA_SEGUNDOS)
        fila = cliente.fila()
    itens = [
        {
            "codigo": item.get("codigo") or "",
            "titulo": item.get("nome") or "",
            "artista": item.get("artista") or "",
            "capa": capa.obter(item.get("capaUrl") or ""),
        }
        for item in (fila.get("itens") or [])[:MAXIMO_FILA]
    ]
    return {"aviso": fila.get("aviso") or "", "itens": itens}


class Comandos:
    def __init__(self, leitor: mpris.LeitorMpris):
        self.leitor = leitor
        self.executor = ThreadPoolExecutor(max_workers=1)
        self.fila = dict(FILA_VAZIA)
        self.fila_faixa: str | None = None
        self.fila_lida_em = 0.0
        self.pedido_fila: tuple[str, Future] | None = None
        self.conferencia: dict | None = None
        self.pedido_posicao: Future | None = None
        self.salto: dict | None = None
        self.aviso = ""
        self.aviso_ate = 0.0

    def aviso_atual(self, agora: float) -> str:
        return self.aviso if agora < self.aviso_ate else ""

    def avisar(self, texto: str, validade: float = VALIDADE_AVISO_SEGUNDOS) -> None:
        self.aviso = texto
        self.aviso_ate = time.monotonic() + validade

    def posicionar(self, leitura: mpris.Leitura, posicao_ms: int) -> None:
        limite = max(0, leitura.duracao_ms - FOLGA_DO_FIM_MS) if leitura.duracao_ms else posicao_ms
        alvo = max(0, min(posicao_ms, limite))
        self.leitor.posicionar(leitura.player, leitura.identificador, alvo)
        self.conferencia = {"alvo": alvo, "em": time.monotonic(), "faixa": leitura.chave, "tentativa": 1}

    def pedir_fila(self, cliente, leitura: mpris.Leitura) -> None:
        if mpris.fonte(leitura) != "spotify":
            self.fila = {"situacao": "aviso", "aviso": "A fila só aparece com o Spotify", "itens": []}
            self.fila_faixa = None
            return
        recente = time.monotonic() - self.fila_lida_em < VALIDADE_FILA_SEGUNDOS
        if self.pedido_fila or (self.fila_faixa == leitura.chave and recente and self.fila["situacao"] == "pronta"):
            return
        self.fila = {**self.fila, "situacao": "carregando", "aviso": ""}
        self.pedido_fila = (leitura.chave, self.executor.submit(baixar_fila, cliente, leitura.codigo_faixa))

    def pular(self, cliente, leitura: mpris.Leitura, indice: int) -> None:
        itens = self.fila["itens"]
        if self.salto or not 0 <= indice < len(itens):
            return
        if self.fila_faixa != leitura.chave:
            self.fila_lida_em = 0.0
            self.pedir_fila(cliente, leitura)
            return
        destino = itens[indice]["codigo"]
        unico = destino not in [item["codigo"] for item in itens[:indice]]
        self.salto = {"restantes": indice + 1, "destino": destino if unico else None, "faixa": None, "em": 0.0}
        self.fila = {**self.fila, "situacao": "carregando"}

    def andar(self, cliente, leitura: mpris.Leitura | None, posicao_ms: int, agora: float) -> bool:
        self._receber_fila()
        self._receber_posicao()
        if leitura is None:
            self.conferencia = None
            self.salto = None
            return False
        self._conferir_posicao(cliente, leitura, posicao_ms, agora)
        return self._continuar_salto(cliente, leitura, agora)

    def _receber_fila(self) -> None:
        if not self.pedido_fila or not self.pedido_fila[1].done():
            return
        faixa, futuro = self.pedido_fila
        self.pedido_fila = None
        erro = futuro.exception()
        if erro:
            self.fila = {"situacao": "aviso", "aviso": mensagem_de_erro(erro), "itens": []}
            return
        resultado = futuro.result()
        situacao = "aviso" if resultado["aviso"] else "pronta"
        self.fila = {"situacao": situacao, **resultado}
        self.fila_faixa = faixa
        self.fila_lida_em = time.monotonic()

    def _receber_posicao(self) -> None:
        if not self.pedido_posicao or not self.pedido_posicao.done():
            return
        futuro, self.pedido_posicao = self.pedido_posicao, None
        erro = futuro.exception()
        if isinstance(erro, ErroCliente):
            self.avisar(mensagem_de_erro(erro))
            return
        if erro is None and futuro.result().get("aviso"):
            self.avisar(futuro.result()["aviso"])

    def _conferir_posicao(self, cliente, leitura: mpris.Leitura, posicao_ms: int, agora: float) -> None:
        conferencia = self.conferencia
        if not conferencia or agora - conferencia["em"] < ESPERA_CONFERIR_SEGUNDOS:
            return
        self.conferencia = None
        if conferencia["faixa"] != leitura.chave:
            return
        corrido = int((agora - conferencia["em"]) * 1000) if leitura.tocando else 0
        esperado = conferencia["alvo"] + corrido
        if abs(posicao_ms - esperado) <= TOLERANCIA_MS:
            return
        if conferencia["tentativa"] == 1:
            self.leitor.deslocar(leitura.player, esperado - posicao_ms)
            self.conferencia = {**conferencia, "alvo": esperado, "em": agora, "tentativa": 2}
            return
        if mpris.fonte(leitura) == "spotify":
            self.pedido_posicao = self.executor.submit(cliente.posicionar, esperado)
            return
        self.avisar("Este player não deixa avançar a música")

    def _continuar_salto(self, cliente, leitura: mpris.Leitura, agora: float) -> bool:
        salto = self.salto
        if not salto:
            return False
        if salto["faixa"] == leitura.chave and agora - salto["em"] < ESPERA_PULO_SEGUNDOS:
            return True
        chegou = salto["destino"] is not None and leitura.codigo_faixa == salto["destino"]
        if chegou or salto["restantes"] <= 0:
            self.salto = None
            self.fila_lida_em = 0.0
            self.pedir_fila(cliente, leitura)
            return False
        self.leitor.controlar(leitura.player, "Next")
        self.salto = {**salto, "restantes": salto["restantes"] - 1, "faixa": leitura.chave, "em": agora}
        return True
