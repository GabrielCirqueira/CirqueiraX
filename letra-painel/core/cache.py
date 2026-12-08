from __future__ import annotations

import hashlib
import json

from . import config


def _caminho(chave: str):
    return config.pasta_cache() / f"{hashlib.sha1(chave.encode()).hexdigest()}.json"


def carregar(chave: str) -> dict | None:
    try:
        return json.loads(_caminho(chave).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def salvar(chave: str, letra: dict) -> None:
    try:
        config.pasta_cache().mkdir(parents=True, exist_ok=True)
        _caminho(chave).write_text(json.dumps(letra, ensure_ascii=False), encoding="utf-8")
    except OSError:
        return
