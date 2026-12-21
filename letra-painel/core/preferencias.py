from __future__ import annotations

from . import config

PADRAO = {
    "pronunciaIngles": "lugar",
    "tipoPronuncia": "simples",
    "outrosIdiomas": "letra",
    "intervaloAlternar": 3,
    "proximaLinha": True,
    "pintarLinha": True,
    "mostrarCapa": True,
    "mostrarIcone": False,
    "mostrarEqualizador": False,
    "progressoLinha": False,
    "progressoMusica": False,
    "fundo": False,
    "mostrarNome": False,
    "mostrarTempo": False,
    "controlesNaBarra": False,
    "negrito": True,
    "mostrarIdioma": True,
    "contagemIntro": True,
    "corDestaque": "verde",
    "alinhamento": "esquerda",
    "animacao": "suave",
    "textoLongo": "reticencias",
    "velocidadeLetreiro": 4,
    "larguraBarra": "normal",
    "larguraPx": 0,
    "tamanhoFonte": 0,
    "tamanhoProxima": 0,
    "antecipacaoMs": 400,
    "esconderPausado": False,
    "semLetra": "titulo",
    "player": "auto",
    "tooltip": "pronunciaETraducao",
    "botaoPausa": False,
    "posicaoControles": "esquerda",
    "posicaoPausa": "direita",
    "posicaoCapa": "esquerda",
    "posicaoIcone": "esquerda",
    "posicaoEqualizador": "esquerda",
    "posicaoTempo": "direita",
    "acaoCtrlClique": "pausar",
    "acaoCliqueMeio": "pausar",
    "arredondamento": "pilula",
    "itensDaFila": 20,
    "capasNaFila": True,
    "traducaoAbaixo": False,
    "tamanhoEmbaixo": 0,
    "corEmbaixo": "destaque",
}

CHAVES_DA_MAQUINA = {"larguraBarra", "larguraPx", "tamanhoFonte", "tamanhoProxima", "tamanhoEmbaixo", "player"}


LIMITE_AJUSTE_MS = 60_000
LIMITE_RITMO_PERMIL = 600


class Preferencias:
    def __init__(self):
        dados = config.carregar_local()
        self.conta: dict = dados.get("conta") or {}
        self.maquina: dict = dados.get("maquina") or {}
        self.ajustes: dict = dados.get("ajustes") or {}
        self.ritmos: dict = dados.get("ritmos") or {}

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
            self.ajustes[faixa] = max(-LIMITE_AJUSTE_MS, min(LIMITE_AJUSTE_MS, milissegundos))
        self._gravar()

    def ajuste_ritmo(self, faixa: str) -> int:
        return int(self.ritmos.get(faixa, 0))

    def ajustar_ritmo(self, faixa: str, permil: int | None) -> None:
        self.ritmos.pop(faixa, None)
        if permil:
            self.ritmos[faixa] = max(-LIMITE_RITMO_PERMIL, min(LIMITE_RITMO_PERMIL, permil))
        self._gravar()

    def _gravar(self) -> None:
        config.salvar_local({"conta": self.conta, "maquina": self.maquina, "ajustes": self.ajustes, "ritmos": self.ritmos})


def valor_valido(chave: str, valor) -> bool:
    return chave in PADRAO and type(valor) is type(PADRAO[chave])
