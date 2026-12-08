from __future__ import annotations

import json
import socket
import urllib.error
import urllib.parse
import urllib.request

TEMPO_LIMITE_SEGUNDOS = 20
CABECALHO_TOKEN = "X-Letra-Token"
PREFIXO_API = "/api/v1/letra-painel"


class ErroCliente(Exception):
    pass


class TokenRecusado(ErroCliente):
    pass


class SemConexao(ErroCliente):
    pass


class PedidoRecusado(ErroCliente):
    pass


class Cliente:
    def __init__(self, url: str, token: str):
        self.url = url
        self.token = token

    def status(self) -> dict:
        return self._pedir("GET", "/status")

    def letra(self, parametros: dict) -> dict:
        preenchidos = {chave: valor for chave, valor in parametros.items() if valor not in (None, "")}
        return self._pedir("GET", "/letra?" + urllib.parse.urlencode(preenchidos))

    def traducao(self, uuid: str) -> dict:
        return self._pedir("POST", f"/letra/{urllib.parse.quote(uuid)}/traducao")

    def fila(self) -> dict:
        return self._pedir("GET", "/fila")

    def tocar_na_fila(self, codigo: str) -> dict:
        return self._pedir("POST", "/fila/tocar", {"codigo": codigo})

    def posicionar(self, posicao_ms: int) -> dict:
        return self._pedir("POST", "/posicao", {"posicaoMs": posicao_ms})

    def preferencias(self) -> dict:
        return self._pedir("GET", "/preferencias")

    def salvar_preferencias(self, preferencias: dict) -> dict:
        return self._pedir("PUT", "/preferencias", {"preferencias": preferencias})

    def _pedir(self, metodo: str, caminho: str, corpo: dict | None = None) -> dict:
        if not self.token:
            raise TokenRecusado("Nenhum token configurado.")
        pedido = urllib.request.Request(
            self.url + PREFIXO_API + caminho,
            data=None if corpo is None else json.dumps(corpo).encode(),
            method=metodo,
            headers={
                CABECALHO_TOKEN: self.token,
                "Accept": "application/json",
                "Content-Type": "application/json",
                "User-Agent": "cirqueirax-letra-painel",
            },
        )
        try:
            with urllib.request.urlopen(pedido, timeout=TEMPO_LIMITE_SEGUNDOS) as resposta:
                return json.loads(resposta.read().decode())["data"]
        except urllib.error.HTTPError as erro:
            if erro.code in (401, 403):
                raise TokenRecusado("Token recusado pelo servidor.") from erro
            if erro.code == 429 or erro.code >= 500:
                raise SemConexao(f"Servidor indisponível ({erro.code}).") from erro
            raise PedidoRecusado(f"Pedido recusado ({erro.code}).") from erro
        except (urllib.error.URLError, socket.timeout, TimeoutError, ConnectionError) as erro:
            raise SemConexao("Sem conexão com o servidor.") from erro
        except (ValueError, KeyError) as erro:
            raise SemConexao("Resposta inesperada do servidor.") from erro
