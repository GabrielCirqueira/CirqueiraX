from __future__ import annotations

import ast
import subprocess

UUID_APPLET = "letra-painel@cirqueirax"
ESQUEMA = "org.cinnamon"
ZONAS = {"esquerda": "left", "centro": "center", "direita": "right"}
PAINEL_PADRAO = "panel1"


def _ler(chave: str) -> str:
    return subprocess.run(["gsettings", "get", ESQUEMA, chave], capture_output=True, text=True, check=True).stdout.strip()


def _gravar(chave: str, valor: str) -> None:
    subprocess.run(["gsettings", "set", ESQUEMA, chave, valor], capture_output=True, text=True, check=True)


def reposicionar(entradas: list[str], zona: str, identificador: int) -> tuple[list[str], bool]:
    partes = [entrada.split(":") for entrada in entradas]
    atual = next((parte for parte in partes if parte[3] == UUID_APPLET), None)
    painel = atual[0] if atual else PAINEL_PADRAO
    numero = atual[4] if atual and len(atual) > 4 else str(identificador)
    outras = [parte for parte in partes if parte[3] != UUID_APPLET]
    vizinhas = sorted((int(p[2]) for p in outras if p[0] == painel and p[1] == zona))
    posicao = vizinhas[0] + 1 if zona == "left" and vizinhas else 0
    for parte in outras:
        if parte[0] == painel and parte[1] == zona and int(parte[2]) >= posicao:
            parte[2] = str(int(parte[2]) + 1)
    outras.append([painel, zona, str(posicao), UUID_APPLET, numero])
    return [":".join(parte) for parte in outras], atual is None


def _entradas() -> list[str]:
    return ast.literal_eval(_ler("enabled-applets").replace("@as ", ""))


def remover() -> None:
    _gravar("enabled-applets", str([entrada for entrada in _entradas() if f":{UUID_APPLET}:" not in entrada]))


def posicionar(nome_da_zona: str) -> None:
    entradas = _entradas()
    identificador = int(_ler("next-applet-id"))
    novas, era_novo = reposicionar(entradas, ZONAS[nome_da_zona], identificador)
    if era_novo:
        _gravar("next-applet-id", str(identificador + 1))
    _gravar("enabled-applets", str(novas))
