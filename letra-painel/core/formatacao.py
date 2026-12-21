from __future__ import annotations

import html

RETICENCIAS = "…"
SEPARADOR = " › "
VERDE = "#3ecf8e"
VERDE_PAUSADO = "#5e8f77"
APAGADO = "#8d8ca2"
SEPARADOR_COR = "#6d6c80"
LARANJA = "#f0a35b"
CARACTERES = {"compacta": 32, "normal": 48, "larga": 64}
PIXELS_POR_CARACTERE = 7
CORES_DESTAQUE = {
    "verde": VERDE,
    "azul": "#4cc2ff",
    "roxo": "#b794f6",
    "rosa": "#ff7eb6",
    "amarelo": "#ffd166",
    "branco": "#ffffff",
}
MINIMO_PROXIMA = 8
LINHAS_NA_DICA = 14
ERROS = {"token": "token recusado", "rede": "sem conexão", "servidor": "erro no servidor"}
NOMES_IDIOMA = {"en": "EN", "pt": "PT", "misto": "EN/PT"}


def cortar(texto: str, largura: int) -> str:
    if len(texto) <= largura:
        return texto
    return texto[: max(0, largura - 1)].rstrip() + RETICENCIAS


def corte_da_pintura(texto: str, fracao: float) -> int:
    if fracao <= 0:
        return 0
    espaco = texto.find(" ", round(min(1.0, fracao) * len(texto)))
    return len(texto) if espaco < 0 else espaco


def fracao_cantada(estado: dict) -> float:
    linha = estado.get("linha")
    if not linha:
        return 0.0
    opcoes = estado["opcoes"]
    alvo = estado["posicaoMs"] * estado["ritmo"] + opcoes["antecipacaoMs"] + estado["ajusteMs"]
    return max(0.0, min(1.0, (alvo - linha["inicioMs"]) / max(1, linha["fimMs"] - linha["inicioMs"])))


def contagem(estado: dict) -> str:
    opcoes = estado["opcoes"]
    falta = int((estado["inicioPrimeiraLinhaMs"] - estado["posicaoMs"] * estado["ritmo"] - opcoes["antecipacaoMs"] - estado["ajusteMs"]) / estado["ritmo"])
    if falta < 1000:
        return ""
    return f"{falta // 60000}:{falta // 1000 % 60:02d}"


def _proxima(estado: dict, sobra: int) -> list[tuple[str, str]]:
    proxima = estado.get("proxima")
    if not proxima or not estado["opcoes"]["proximaLinha"] or sobra - len(SEPARADOR) < MINIMO_PROXIMA:
        return []
    return [(SEPARADOR, SEPARADOR_COR), (cortar(proxima["texto"], sobra - len(SEPARADOR)), APAGADO)]


def _titulo(estado: dict, largura: int, etiquetas: list[str]) -> list[tuple[str, str]]:
    sufixo = "".join(f" · {etiqueta}" for etiqueta in etiquetas if etiqueta)
    return [(cortar(estado["musica"], max(MINIMO_PROXIMA, largura - len(sufixo))), ""), (sufixo, APAGADO)]


def _linha(estado: dict, largura: int, pausado: bool) -> list[tuple[str, str]]:
    texto = cortar(estado["linha"]["principal"], largura)
    opcoes = estado["opcoes"]
    corte = corte_da_pintura(texto, fracao_cantada(estado)) if opcoes["pintarLinha"] else 0
    pecas = [
        (texto[:corte], VERDE_PAUSADO if pausado else CORES_DESTAQUE.get(opcoes["corDestaque"], VERDE)),
        (texto[corte:], APAGADO if pausado else ""),
    ]
    return pecas if pausado else pecas + _proxima(estado, largura - len(texto))


def largura_em_caracteres(opcoes: dict) -> int:
    if opcoes["larguraPx"]:
        return max(CARACTERES["compacta"], opcoes["larguraPx"] // PIXELS_POR_CARACTERE)
    return CARACTERES.get(opcoes["larguraBarra"], CARACTERES["normal"])


def pecas(estado: dict) -> list[tuple[str, str]]:
    conteudo = _conteudo(estado)
    if not conteudo or estado["estado"] in ("erro", "buscando", "intro", "semLetra"):
        return conteudo
    opcoes = estado["opcoes"]
    nome = [(f"{cortar(estado['titulo'], 20)} · ", APAGADO)] if opcoes["mostrarNome"] else []
    segundos = max(0, estado["posicaoMs"]) // 1000
    tempo = [(f"  {segundos // 60}:{segundos % 60:02d}", APAGADO)] if opcoes["mostrarTempo"] else []
    return nome + conteudo + tempo


def _conteudo(estado: dict) -> list[tuple[str, str]]:
    opcoes = estado["opcoes"]
    largura = largura_em_caracteres(opcoes)
    situacao = estado["estado"]
    pausado = situacao == "pausado"
    if situacao in ("nada", "escondida") or (pausado and opcoes["esconderPausado"]):
        return []
    if situacao == "erro":
        return [(ERROS[estado["erro"]], LARANJA)]
    if situacao == "buscando":
        return [(cortar(estado["titulo"], largura - 2), ""), (" …", LARANJA)]
    if situacao == "semLetra":
        if opcoes["semLetra"] == "nada":
            return []
        return _titulo(estado, largura, [estado["rotuloSemLetra"]])
    if estado.get("linha"):
        return _linha(estado, largura, pausado)
    if situacao == "instrumental":
        return [("♪ ♪ ♪", APAGADO)] + _proxima(estado, largura - 5)
    etiquetas = []
    if situacao == "intro":
        etiquetas = [
            NOMES_IDIOMA.get(estado["idiomaMusica"], "") if opcoes["mostrarIdioma"] else "",
            contagem(estado) if opcoes["contagemIntro"] else "",
        ]
    return _titulo(estado, largura, etiquetas)


def texto_simples(estado: dict) -> str:
    return "".join(texto for texto, _ in pecas(estado))


def texto_marcado(estado: dict) -> str:
    partes = []
    for texto, cor in pecas(estado):
        if not texto:
            continue
        seguro = html.escape(texto, quote=False)
        partes.append(f'<span foreground="{cor}">{seguro}</span>' if cor else seguro)
    return "".join(partes)


def dica(linha: dict | None, musica: str, preferencias: dict, pronuncia: str, aviso: str = "", texto_sem_tempo: list[dict] | None = None) -> str:
    partes = [musica, aviso]
    if linha and preferencias["tooltip"] != "nada":
        traducao = "" if linha.get("idioma") == "pt" else linha.get("traducao") or ""
        partes += [linha.get("texto") or "", pronuncia, traducao]
    if texto_sem_tempo and preferencias["tooltip"] != "nada":
        partes += [item["texto"] for item in texto_sem_tempo[:LINHAS_NA_DICA]]
        if len(texto_sem_tempo) > LINHAS_NA_DICA:
            partes.append(f"… mais {len(texto_sem_tempo) - LINHAS_NA_DICA} linhas no menu, aba Letra")
    return "\n".join(parte for parte in partes if parte)
