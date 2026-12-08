from __future__ import annotations

import os
import re
import shutil
import subprocess
import time

from .mpris import PREFIXO_MPRIS

COMANDO = "pactl"
TEMPO_LIMITE_SEGUNDOS = 1.0
VOLUME_MAXIMO = 100
INTERVALO_DEVOLVER_SEGUNDOS = 0.5
PADRAO_BLOCO = re.compile(r"^Sink Input #(\d+)$", re.MULTILINE)
PADRAO_NIVEL = re.compile(r"^\s*Volume:.*?(\d+)%", re.MULTILINE)
PADRAO_MUDO = re.compile(r"^\s*Mute:\s*(yes|no)", re.MULTILINE)
PADRAO_PROPRIEDADE = re.compile(r'^\s*([\w.-]+) = "(.*)"$', re.MULTILINE)
CHAVES_DE_NOME = ("application.name", "application.process.binary", "application.id", "node.name")
FAMILIA_CHROMIUM = ("chrom", "brave", "vivaldi", "opera", "msedge", "microsoft edge")
INDISPONIVEL = {"disponivel": False, "nivel": 0, "mudo": False, "motivo": "O volume aparece quando a música está tocando"}
SEM_PACTL = {**INDISPONIVEL, "motivo": "Para controlar o volume, instale o pacote pulseaudio-utils"}


def termos_do_player(player: str) -> tuple[str, ...]:
    nome = player[len(PREFIXO_MPRIS):].split(".")[0].lower()
    return FAMILIA_CHROMIUM if nome.startswith("chrom") else (nome,)


def ler_fluxos(saida: str) -> list[dict]:
    partes = PADRAO_BLOCO.split(saida)[1:]
    fluxos = []
    for indice, bloco in zip(partes[::2], partes[1::2]):
        nivel = PADRAO_NIVEL.search(bloco)
        mudo = PADRAO_MUDO.search(bloco)
        propriedades = dict(PADRAO_PROPRIEDADE.findall(bloco))
        fluxos.append(
            {
                "indice": indice,
                "nivel": int(nivel.group(1)) if nivel else 0,
                "mudo": bool(mudo) and mudo.group(1) == "yes",
                "processo": propriedades.get("application.process.id", ""),
                "nomes": " ".join(propriedades.get(chave, "") for chave in CHAVES_DE_NOME).lower(),
            }
        )
    return fluxos


def do_player(fluxos: list[dict], player: str, processo: int | None) -> list[dict]:
    pelo_processo = [fluxo for fluxo in fluxos if processo and fluxo["processo"] == str(processo)]
    return pelo_processo or [fluxo for fluxo in fluxos if any(termo in fluxo["nomes"] for termo in termos_do_player(player))]


def executar(*argumentos: str) -> str:
    try:
        resultado = subprocess.run(
            (COMANDO, *argumentos),
            capture_output=True,
            text=True,
            timeout=TEMPO_LIMITE_SEGUNDOS,
            env={**os.environ, "LC_ALL": "C"},
            check=False,
        )
    except (OSError, subprocess.SubprocessError, UnicodeDecodeError):
        return ""
    return resultado.stdout


class Volume:
    def __init__(self):
        self.atual = INDISPONIVEL
        self.fluxos: list[dict] = []

    def limpar(self) -> None:
        self.atual = INDISPONIVEL
        self.fluxos = []

    def ler(self, player: str, processo: int | None) -> None:
        if not shutil.which(COMANDO):
            self.atual = SEM_PACTL
            return
        self.fluxos = do_player(ler_fluxos(executar("list", "sink-inputs")), player, processo)
        if not self.fluxos:
            self.atual = INDISPONIVEL
            return
        self.atual = {
            "disponivel": True,
            "nivel": max(fluxo["nivel"] for fluxo in self.fluxos),
            "mudo": all(fluxo["mudo"] for fluxo in self.fluxos),
            "motivo": "",
        }

    def definir(self, nivel: int) -> None:
        if not self.fluxos:
            return
        alvo = max(0, min(VOLUME_MAXIMO, nivel))
        for fluxo in self.fluxos:
            executar("set-sink-input-volume", fluxo["indice"], f"{alvo}%")
            executar("set-sink-input-mute", fluxo["indice"], "0")
        self.atual = {**self.atual, "nivel": alvo, "mudo": False}

    def silenciar(self) -> None:
        if not self.fluxos:
            return
        mudo = not self.atual["mudo"]
        for fluxo in self.fluxos:
            executar("set-sink-input-mute", fluxo["indice"], "1" if mudo else "0")
        self.atual = {**self.atual, "mudo": mudo}


class Silencio:
    def __init__(self):
        self.alvo: tuple[str, int | None] | None = None
        self.devolvendo = False
        self.proxima_tentativa = 0.0

    def calar(self, player: str, processo: int | None) -> None:
        volume = Volume()
        volume.ler(player, processo)
        if not volume.fluxos or (volume.atual["mudo"] and not self.alvo):
            return
        self.alvo = (player, processo)
        self.devolvendo = False
        for fluxo in volume.fluxos:
            executar("set-sink-input-mute", fluxo["indice"], "1")

    def devolver(self) -> None:
        self.devolvendo = self.alvo is not None
        self.proxima_tentativa = 0.0
        self.andar()

    def andar(self) -> None:
        if not self.devolvendo or time.monotonic() < self.proxima_tentativa:
            return
        self.proxima_tentativa = time.monotonic() + INTERVALO_DEVOLVER_SEGUNDOS
        volume = Volume()
        volume.ler(*self.alvo)
        if not volume.fluxos:
            return
        for fluxo in volume.fluxos:
            executar("set-sink-input-mute", fluxo["indice"], "0")
        self.alvo = None
        self.devolvendo = False
