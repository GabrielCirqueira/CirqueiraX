from __future__ import annotations

RETICENCIAS = "…"
SEPARADOR_LETREIRO = "   •   "
SEPARADOR_JUNTO = "  ·  "
PAUSA_LETREIRO_PASSOS = 6


def cortar(texto: str, largura: int) -> str:
    if len(texto) <= largura:
        return texto
    return texto[: max(1, largura - 1)].rstrip() + RETICENCIAS


def letreiro(texto: str, largura: int, passo: int) -> str:
    if len(texto) <= largura:
        return texto
    ciclo = texto + SEPARADOR_LETREIRO
    deslocamento = max(0, passo - PAUSA_LETREIRO_PASSOS) % len(ciclo)
    return (ciclo * 2)[deslocamento : deslocamento + largura]


def duas_linhas(texto: str, largura: int) -> str:
    if len(texto) <= largura:
        return texto
    corte = texto.rfind(" ", 0, largura + 1)
    corte = corte if corte > 0 else largura
    return f"{texto[:corte].rstrip()}\n{cortar(texto[corte:].lstrip(), largura)}"


def ajustar(texto: str, preferencias: dict, passo: int) -> str:
    largura = int(preferencias["largura"])
    modo = preferencias["textoLongo"]
    if "\n" in texto:
        return "\n".join(cortar(parte, largura) for parte in texto.split("\n"))
    if modo == "letreiro":
        return letreiro(texto, largura, passo)
    if modo == "duasLinhas":
        return duas_linhas(texto, largura)
    return cortar(texto, largura)


def pronuncia_da_linha(linha: dict, preferencias: dict) -> str:
    if linha.get("idioma") != "en" and preferencias["outrosIdiomas"] != "pronunciar":
        return ""
    return (linha.get("pronuncia") or {}).get(preferencias["modoPronuncia"], "")


def traducao_da_linha(linha: dict) -> str:
    if linha.get("idioma") == "pt":
        return ""
    return linha.get("traducao") or ""


def compor(linha: dict, preferencias: dict, segundos: float) -> str:
    texto = linha.get("texto") or ""
    pronuncia = pronuncia_da_linha(linha, preferencias)
    traducao = traducao_da_linha(linha)
    mostrar = preferencias["mostrar"]
    if mostrar == "pronuncia":
        return pronuncia or texto
    if mostrar == "traducao":
        return traducao or texto
    if mostrar == "letraEPronuncia" and pronuncia:
        separador = "\n" if preferencias["textoLongo"] == "duasLinhas" else SEPARADOR_JUNTO
        return f"{texto}{separador}{pronuncia}"
    if mostrar == "alternar":
        opcoes = [opcao for opcao in (texto, pronuncia, traducao) if opcao]
        if opcoes:
            return opcoes[int(segundos / int(preferencias["intervaloAlternar"])) % len(opcoes)]
    return texto


def partes_da_linha(linha: dict, preferencias: dict, segundos: float) -> tuple[str, str]:
    texto = linha.get("texto") or ""
    if preferencias["mostrar"] != "letraEPronuncia":
        return compor(linha, preferencias, segundos), ""
    return texto, pronuncia_da_linha(linha, preferencias)


def dica(linha: dict | None, musica: str, preferencias: dict, aviso: str = "") -> str:
    partes = [musica, aviso]
    if linha and preferencias["tooltip"] != "nada":
        partes += [linha.get("texto") or "", pronuncia_da_linha(linha, preferencias), traducao_da_linha(linha)]
    return "\n".join(parte for parte in partes if parte)
