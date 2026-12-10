from __future__ import annotations

from . import sincronia

MS_POR_LETRA = 85
PINTURA_MINIMA_MS = 1500
ESPERA_INSTRUMENTAL_MS = 6000
INSTRUMENTAL_MINIMO_MS = 4000
PROPORCAO_MISTA = 0.15
LINHAS_ANTERIORES = 2
LINHAS_NO_MENU = 6
LINHAS_DO_TEXTO_SIMPLES = 400
MODOS_COM_ORIGINAL = ("desligada", "lugar", "embaixo")
CAMPOS_PRONUNCIA = {"simples": "simples", "clara": "clara", "falaNatural": "natural"}


def tem_texto(linha: dict) -> bool:
    return bool((linha.get("texto") or "").strip("♪♫ \t"))


def idioma_da_musica(letra: dict) -> str:
    principal = letra.get("idiomaPrincipal") or "outro"
    linhas = [linha for linha in letra.get("linhas") or [] if tem_texto(linha)]
    if not linhas:
        return principal
    partes = [sum(linha.get("idioma") == idioma for linha in linhas) / len(linhas) for idioma in ("en", "pt")]
    return "misto" if min(partes) >= PROPORCAO_MISTA else principal


def pronuncia_da_linha(linha: dict, preferencias: dict) -> str:
    if linha.get("idioma") != "en" and preferencias["outrosIdiomas"] != "pronunciar":
        return ""
    campo = CAMPOS_PRONUNCIA.get(preferencias["tipoPronuncia"], "simples")
    return (linha.get("pronuncia") or {}).get(campo, "")


def texto_sem_tempo(letra: dict, preferencias: dict) -> list[dict]:
    linhas = [linha for linha in letra.get("linhas") or [] if tem_texto(linha)][:LINHAS_DO_TEXTO_SIMPLES]
    resultado = []
    for linha in linhas:
        principal, embaixo = partes_da_linha(linha, preferencias)
        resultado.append({"texto": principal, "embaixo": embaixo})
    return resultado


def traducao_da_linha(linha: dict) -> str:
    return "" if linha.get("idioma") == "pt" else linha.get("traducao") or ""


def traducao_abaixo(linha: dict, preferencias: dict) -> bool:
    return bool(preferencias["traducaoAbaixo"] and traducao_da_linha(linha) and preferencias["pronunciaIngles"] in MODOS_COM_ORIGINAL)


def partes_da_linha(linha: dict, preferencias: dict, segundos: float = 0) -> tuple[str, str]:
    texto = (linha.get("texto") or "").strip()
    fala = pronuncia_da_linha(linha, preferencias)
    traducao = traducao_da_linha(linha)
    modo = preferencias["pronunciaIngles"]
    if traducao_abaixo(linha, preferencias):
        return (fala or texto) if modo == "lugar" else texto, traducao
    if modo == "lugar":
        return fala or texto, ""
    if modo == "embaixo":
        return texto, fala
    if modo == "traducao":
        return traducao or texto, ""
    if modo == "traducaoEmbaixo":
        return texto, traducao
    if modo == "alternar":
        opcoes = [opcao for opcao in (texto, fala, traducao) if opcao]
        if opcoes:
            return opcoes[int(max(0.0, segundos) / preferencias["intervaloAlternar"]) % len(opcoes)], ""
    return texto, ""


def vizinhas(linhas: list[dict], cantadas: list[int], indice: int, preferencias: dict) -> list[dict]:
    atual = max((ordem for ordem, posicao in enumerate(cantadas) if posicao <= indice), default=-1)
    inicio = max(0, atual - LINHAS_ANTERIORES)
    return [
        {
            "inicioMs": linhas[posicao]["inicioMs"],
            "texto": partes_da_linha(linhas[posicao], preferencias)[0],
            "atual": inicio + ordem == atual,
        }
        for ordem, posicao in enumerate(cantadas[inicio : inicio + LINHAS_NO_MENU])
    ]


def montar(linhas: list[dict], alvo_ms: int, duracao_ms: int, preferencias: dict) -> dict | None:
    cantadas = [indice for indice, linha in enumerate(linhas) if tem_texto(linha) and linha.get("inicioMs") is not None]
    if not cantadas:
        return None
    primeira = linhas[cantadas[0]]["inicioMs"]
    if alvo_ms < primeira:
        return {"estado": "intro", "inicioPrimeiraLinhaMs": primeira, "vizinhas": vizinhas(linhas, cantadas, -1, preferencias)}
    indice = sincronia.indice_ativo(linhas, alvo_ms, 0, 0)
    atual = linhas[indice]
    seguinte = next((linhas[posicao] for posicao in cantadas if posicao > indice), None)
    proxima = None
    if seguinte:
        proxima = {"inicioMs": seguinte["inicioMs"], "texto": partes_da_linha(seguinte, preferencias)[0]}
    inicio = atual["inicioMs"]
    perto = vizinhas(linhas, cantadas, indice, preferencias)
    limite = linhas[indice + 1]["inicioMs"] if indice + 1 < len(linhas) else max(duracao_ms, inicio + PINTURA_MINIMA_MS)
    if not tem_texto(atual):
        fim = seguinte["inicioMs"] if seguinte else limite
        return {"estado": "instrumental", "trecho": {"inicioMs": inicio, "fimMs": fim}, "proxima": proxima, "vizinhas": perto}
    letras = len(atual["texto"].strip())
    pintura = max(1, min(limite - inicio, max(PINTURA_MINIMA_MS, letras * MS_POR_LETRA)))
    espera = inicio + max(ESPERA_INSTRUMENTAL_MS, pintura)
    if seguinte and seguinte["inicioMs"] - espera >= INSTRUMENTAL_MINIMO_MS and alvo_ms > espera:
        return {"estado": "instrumental", "trecho": {"inicioMs": espera, "fimMs": seguinte["inicioMs"]}, "proxima": proxima, "vizinhas": perto}
    principal, embaixo = partes_da_linha(atual, preferencias, (alvo_ms - inicio) / 1000)
    return {
        "estado": "linha",
        "linha": {
            "indice": indice,
            "inicioMs": inicio,
            "fimMs": inicio + pintura,
            "principal": principal,
            "embaixo": embaixo,
            "traducaoAbaixo": traducao_abaixo(atual, preferencias) or preferencias["pronunciaIngles"] == "traducaoEmbaixo" and bool(traducao_da_linha(atual)),
            "idioma": atual.get("idioma") or "outro",
        },
        "proxima": proxima,
        "vizinhas": perto,
        "original": atual,
    }
