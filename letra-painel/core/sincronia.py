from __future__ import annotations

TOLERANCIA_MS = 250
VERSOES_ALTERADAS = ("mais_lenta", "mais_rapida")
RITMO_MINIMO = 0.4
RITMO_MAXIMO = 2.5
DIFERENCA_MINIMA = 0.015


def ritmo_da_versao(letra: dict | None, duracao_tocando_ms: int) -> float:
    if not letra or letra.get("versaoAlterada") not in VERSOES_ALTERADAS:
        return 1.0
    original = letra.get("duracaoOriginalMs") or 0
    if original <= 0 or duracao_tocando_ms <= 0:
        return 1.0
    razao = original / duracao_tocando_ms
    if not RITMO_MINIMO <= razao <= RITMO_MAXIMO or abs(razao - 1) < DIFERENCA_MINIMA:
        return 1.0
    return razao


def ritmo_efetivo(automatico: float, ajuste_permil: int) -> float:
    return max(RITMO_MINIMO, min(RITMO_MAXIMO, automatico * (1 + ajuste_permil / 1000)))


class Relogio:
    def __init__(self):
        self.reiniciar()

    def reiniciar(self) -> None:
        self.base_ms = 0
        self.instante = 0.0
        self.tocando = False
        self.ultima_leitura: int | None = None

    def posicao_ms(self, agora: float) -> int:
        if not self.tocando:
            return self.base_ms
        return self.base_ms + int((agora - self.instante) * 1000)

    def atualizar(self, leitura_ms: int, tocando: bool, agora: float) -> None:
        mudou_situacao = tocando != self.tocando
        travada = tocando and not mudou_situacao and leitura_ms == self.ultima_leitura
        fora_do_tempo = abs(leitura_ms - self.posicao_ms(agora)) > TOLERANCIA_MS
        primeira = self.ultima_leitura is None
        self.ultima_leitura = leitura_ms
        if travada:
            return
        if primeira or mudou_situacao or fora_do_tempo:
            self.base_ms = leitura_ms
            self.instante = agora
            self.tocando = tocando


def indice_ativo(linhas: list[dict], posicao_ms: int, antecipacao_ms: int, ajuste_ms: int) -> int:
    alvo = posicao_ms + antecipacao_ms + ajuste_ms
    ativo = -1
    for indice, linha in enumerate(linhas):
        inicio = linha.get("inicioMs")
        if inicio is not None and inicio <= alvo:
            ativo = indice
    return ativo
