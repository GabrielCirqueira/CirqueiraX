from __future__ import annotations

from . import config

PADRAO = {
    "largura": 60,
    "textoLongo": "reticencias",
    "velocidadeLetreiro": 4,
    "mostrar": "letra",
    "intervaloAlternar": 3,
    "tooltip": "pronunciaETraducao",
    "modoPronuncia": "simples",
    "outrosIdiomas": "letra",
    "antecipacaoMs": 400,
    "esconderPausado": True,
    "semLetra": "titulo",
    "player": "auto",
    "tamanhoFonte": 0,
}

CHAVES_DA_MAQUINA = {"largura", "tamanhoFonte", "player"}


class Preferencias:
    def __init__(self):
        dados = config.carregar_local()
        self.conta: dict = dados.get("conta") or {}
        self.maquina: dict = dados.get("maquina") or {}
        self.ajustes: dict = dados.get("ajustes") or {}

    def atuais(self) -> dict:
        juntas = {**PADRAO, **self.conta, **self.maquina}
        return {chave: juntas[chave] for chave in PADRAO}

    def receber_da_conta(self, conta: dict) -> None:
        if conta == self.conta:
            return
        self.conta = conta
        self._gravar()

    def definir_na_maquina(self, chave: str, valor) -> None:
        self.maquina[chave] = valor
        self._gravar()

    def definir_localmente_na_conta(self, chave: str, valor) -> None:
        self.conta = {**self.conta, chave: valor}
        self._gravar()

    def ajuste(self, faixa: str) -> int:
        return int(self.ajustes.get(faixa, 0))

    def ajustar(self, faixa: str, milissegundos: int | None) -> None:
        self.ajustes.pop(faixa, None)
        if milissegundos:
            self.ajustes[faixa] = max(-10000, min(10000, milissegundos))
        self._gravar()

    def _gravar(self) -> None:
        config.salvar_local({"conta": self.conta, "maquina": self.maquina, "ajustes": self.ajustes})


def valor_valido(chave: str, valor) -> bool:
    return chave in PADRAO and type(valor) is type(PADRAO[chave])
