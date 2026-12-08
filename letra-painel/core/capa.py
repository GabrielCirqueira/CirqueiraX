from __future__ import annotations

import hashlib
import urllib.parse
import urllib.request

from . import config

TEMPO_LIMITE_SEGUNDOS = 8
TAMANHO_MAXIMO_BYTES = 4 * 1024 * 1024


def obter(url: str) -> str:
    if url.startswith("file://"):
        return urllib.parse.unquote(url[len("file://"):])
    if not url.startswith(("https://", "http://")):
        return ""
    url = url.replace("//open.spotify.com/image/", "//i.scdn.co/image/")
    pasta = config.pasta_cache() / "capas"
    destino = pasta / hashlib.sha1(url.encode()).hexdigest()
    if destino.is_file():
        return str(destino)
    try:
        pasta.mkdir(parents=True, exist_ok=True)
        pedido = urllib.request.Request(url, headers={"User-Agent": "cirqueirax-letra-painel"})
        with urllib.request.urlopen(pedido, timeout=TEMPO_LIMITE_SEGUNDOS) as resposta:
            dados = resposta.read(TAMANHO_MAXIMO_BYTES)
        destino.write_bytes(dados)
    except (OSError, ValueError):
        return ""
    return str(destino)
