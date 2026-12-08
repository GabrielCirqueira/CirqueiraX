from __future__ import annotations

import json
import os
from pathlib import Path

URL_PADRAO = "https://x.cirqueira.com"
NOME_ENV = "letra-painel.env"
NOME_LOCAL = "letra-painel.json"


def pasta_config() -> Path:
    base = os.environ.get("XDG_CONFIG_HOME") or str(Path.home() / ".config")
    return Path(base) / "cirqueirax"


def pasta_cache() -> Path:
    base = os.environ.get("XDG_CACHE_HOME") or str(Path.home() / ".cache")
    return Path(base) / "cirqueirax-letra-painel"


def normalizar_url(url: str) -> str:
    limpa = url.strip().rstrip("/") or URL_PADRAO
    if limpa.startswith(("http://", "https://")):
        return limpa
    return f"https://{limpa}"


def carregar_credenciais() -> tuple[str, str]:
    valores = {}
    caminho = pasta_config() / NOME_ENV
    if caminho.is_file():
        for linha in caminho.read_text(encoding="utf-8").splitlines():
            chave, separador, valor = linha.partition("=")
            if separador:
                valores[chave.strip()] = valor.strip()
    return normalizar_url(valores.get("URL", URL_PADRAO)), valores.get("TOKEN", "")


def salvar_credenciais(url: str, token: str) -> Path:
    pasta_config().mkdir(parents=True, exist_ok=True)
    caminho = pasta_config() / NOME_ENV
    descritor = os.open(caminho, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(descritor, "w", encoding="utf-8") as arquivo:
        arquivo.write(f"URL={normalizar_url(url)}\nTOKEN={token.strip()}\n")
    os.chmod(caminho, 0o600)
    return caminho


def carregar_local() -> dict:
    caminho = pasta_config() / NOME_LOCAL
    try:
        dados = json.loads(caminho.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return dados if isinstance(dados, dict) else {}


def salvar_local(dados: dict) -> None:
    pasta_config().mkdir(parents=True, exist_ok=True)
    caminho = pasta_config() / NOME_LOCAL
    temporario = caminho.with_suffix(".tmp")
    temporario.write_text(json.dumps(dados, ensure_ascii=False), encoding="utf-8")
    temporario.replace(caminho)
