from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor

from . import mpris
from .volume import Silencio

ESPERA_CHEGAR_SEGUNDOS = 4.0
ESPERA_PULO_SEGUNDOS = 2.0
NAO_CHEGOU = "Não consegui ir até essa música"


class Salto:
    def __init__(self, leitor: mpris.LeitorMpris, executor: ThreadPoolExecutor, cliente, leitura: mpris.Leitura, itens: list, indice: int):
        self.leitor = leitor
        self.executor = executor
        self.cliente = cliente
        self.destino = itens[indice]["codigo"]
        self.titulo = itens[indice]["titulo"]
        self.indice = indice
        self.unico = self.destino not in [item["codigo"] for item in itens[:indice]]
        self.origem = leitura.chave
        self.pedido = executor.submit(cliente.tocar_na_fila, self.destino)
        self.respondido_em = 0.0
        self.releitura = None
        self.restantes: int | None = None
        self.faixa_pulada: str | None = None
        self.pulado_em = 0.0
        self.aviso = ""

    def andar(self, leitura: mpris.Leitura, silencio: Silencio, agora: float) -> bool:
        if self.restantes is not None:
            return self._pular(leitura, silencio, agora)
        if self.releitura:
            return self._procurar_na_fila()
        return self._esperar_direto(leitura, agora)

    def _chegou(self, leitura: mpris.Leitura) -> bool:
        if leitura.chave == self.origem or not self.unico:
            return False
        return leitura.codigo_faixa == self.destino or leitura.titulo == self.titulo

    def _esperar_direto(self, leitura: mpris.Leitura, agora: float) -> bool:
        if self._chegou(leitura):
            return True
        if not self.pedido.done():
            return False
        tocou = self.pedido.exception() is None and self.pedido.result().get("tocou")
        if tocou:
            self.respondido_em = self.respondido_em or agora
            if agora - self.respondido_em < ESPERA_CHEGAR_SEGUNDOS:
                return False
        if leitura.chave == self.origem:
            self.restantes = self.indice + 1
            return False
        self.releitura = self.executor.submit(self.cliente.fila)
        return False

    def _procurar_na_fila(self) -> bool:
        if not self.releitura.done():
            return False
        itens = [] if self.releitura.exception() else self.releitura.result().get("itens") or []
        codigos = [item.get("codigo") for item in itens]
        if self.destino not in codigos:
            self.aviso = NAO_CHEGOU
            return True
        self.restantes = codigos.index(self.destino) + 1
        return False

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
