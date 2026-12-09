from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor

from . import mpris
from .volume import Silencio

ESPERA_CHEGAR_SEGUNDOS = 6.0
ESPERA_PULO_SEGUNDOS = 2.0
LIMITE_TOTAL_SEGUNDOS = 45.0
NAO_TROCOU = "O Spotify não trocou de música"


class Salto:
    def __init__(self, leitor: mpris.LeitorMpris, executor: ThreadPoolExecutor, cliente, leitura: mpris.Leitura, itens: list, indice: int, agora: float):
        self.leitor = leitor
        self.destino = itens[indice]["codigo"]
        self.titulo = itens[indice]["titulo"]
        self.indice = indice
        self.unico = self.destino not in [item["codigo"] for item in itens[:indice]]
        self.origem = leitura.chave
        self.pedido = executor.submit(cliente.tocar_na_fila, self.destino)
        self.iniciado_em = agora
        self.respondido_em = 0.0
        self.restantes: int | None = None
        self.faixa_pulada: str | None = None
        self.pulado_em = 0.0
        self.aviso = ""

    def andar(self, leitura: mpris.Leitura, silencio: Silencio, agora: float) -> bool:
        if agora - self.iniciado_em > LIMITE_TOTAL_SEGUNDOS:
            return True
        if self.restantes is not None:
            return self._pular(leitura, silencio, agora)
        return self._esperar_direto(leitura, agora)

    def _chegou(self, leitura: mpris.Leitura) -> bool:
        if leitura.chave == self.origem or not self.unico:
            return False
        return leitura.codigo_faixa == self.destino or leitura.titulo == self.titulo

    def _esperar_direto(self, leitura: mpris.Leitura, agora: float) -> bool:
        if self._chegou(leitura) or not self.pedido.done():
            return self._chegou(leitura)
        if self.pedido.exception() is not None or not self.pedido.result().get("tocou"):
            self.restantes = self.indice + 1
            return False
        if leitura.chave != self.origem:
            return True
        self.respondido_em = self.respondido_em or agora
        if agora - self.respondido_em < ESPERA_CHEGAR_SEGUNDOS:
            return False
        self.aviso = NAO_TROCOU
        return True

    def _pular(self, leitura: mpris.Leitura, silencio: Silencio, agora: float) -> bool:
        if self.faixa_pulada == leitura.chave and agora - self.pulado_em < ESPERA_PULO_SEGUNDOS:
            return False
        if self._chegou(leitura) or self.restantes <= 0:
            return True
        silencio.calar(leitura.player, self.leitor.processo(leitura.player))
        self.leitor.controlar(leitura.player, "Next")
        self.restantes -= 1
        self.faixa_pulada = leitura.chave
        self.pulado_em = agora
        return False
