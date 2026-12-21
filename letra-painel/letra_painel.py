#!/usr/bin/env python3
from __future__ import annotations

import argparse
import getpass
import html
import json
import re
import sys
import time

from jeepney import DBusAddress, new_method_call
from jeepney.io.blocking import open_dbus_connection
from jeepney.wrappers import DBusErrorResponse, unwrap_msg

from core import config, formatacao, painel
from core.cliente import Cliente, ErroCliente, TokenRecusado
from core.publicacao import CAMINHO, INTERFACE, NOME_BARRAMENTO, JaEstaRodando

INTERVALO_SAIDA_SEGUNDOS = 0.25
PADRAO_TOKEN = re.compile(r"cxlp_[0-9a-f]{64}")
TENTATIVAS_TOKEN = 3
SAIDA_TOKEN_RECUSADO = 2


def chamar(conexao, metodo: str, assinatura: str = "", argumentos: tuple = ()):
    endereco = DBusAddress(CAMINHO, bus_name=NOME_BARRAMENTO, interface=INTERFACE)
    mensagem = new_method_call(endereco, metodo, assinatura or None, argumentos)
    return unwrap_msg(conexao.send_and_get_reply(mensagem, timeout=3))


def obter_estado(conexao) -> dict:
    try:
        return json.loads(chamar(conexao, "Obter")[0])
    except (DBusErrorResponse, TimeoutError):
        return {"estado": "parado", "texto": "", "dica": "O serviço da letra não está rodando", "status": "Serviço parado"}


def formatar_saida(estado: dict, formato: str) -> str:
    dica = html.escape(estado.get("dica", ""), quote=False)
    marcado = formatacao.texto_marcado(estado) if "opcoes" in estado else ""
    if formato == "waybar":
        return json.dumps(
            {"text": marcado, "tooltip": dica, "class": estado.get("estado", "")},
            ensure_ascii=False,
        )
    if formato == "genmon":
        return f"<txt>{marcado}</txt>\n<tool>{dica}</tool>"
    return estado.get("texto", "")


def saida(formato: str, seguir: bool) -> int:
    conexao = open_dbus_connection(bus="SESSION")
    anterior = None
    while True:
        atual = formatar_saida(obter_estado(conexao), formato)
        if atual != anterior:
            print(atual, flush=True)
            anterior = atual
        if not seguir:
            return 0
        time.sleep(INTERVALO_SAIDA_SEGUNDOS)


def testar() -> int:
    url, token = config.carregar_credenciais()
    try:
        dados = Cliente(url, token).status()
    except TokenRecusado:
        print(f"O servidor {url} recusou o token salvo.")
        return SAIDA_TOKEN_RECUSADO
    except ErroCliente as erro:
        print(f"Falhou ({url}): {erro}")
        return 1
    print(f"Conectado a {url} como {dados['usuario']}, aparelho \"{dados['aparelho']}\".")
    return 0


def extrair_token(colado: str) -> str:
    encontrado = PADRAO_TOKEN.search(colado)
    return encontrado.group(0) if encontrado else ""


def pedir_token() -> str:
    colado = getpass.getpass("Cole o token e aperte Enter (ele não aparece na tela): ")
    token = extrair_token(colado)
    if token:
        print(f"Recebido: {token[:9]}…{token[-4:]}")
        return token
    print(f"Isso não é um token: chegaram {len(colado)} caracteres e ele precisa começar com cxlp_.")
    print("No terminal, cole com Ctrl+Shift+V.")
    return ""


def configurar(url: str | None) -> int:
    url = url or config.carregar_credenciais()[0]
    for _ in range(TENTATIVAS_TOKEN):
        token = pedir_token()
        if not token:
            continue
        config.salvar_credenciais(url, token)
        resultado = testar()
        if resultado != SAIDA_TOKEN_RECUSADO:
            return resultado
    return SAIDA_TOKEN_RECUSADO


def iniciar() -> int:
    from core.servico import Servico

    try:
        Servico().rodar()
    except JaEstaRodando:
        print("O serviço já está rodando.")
        return 1
    return 0


def montar_argumentos() -> argparse.ArgumentParser:
    analisador = argparse.ArgumentParser(prog="cirqueirax-letra", description="Lyrix: letra da música na barra de tarefas")
    comandos = analisador.add_subparsers(dest="comando", required=True)
    comandos.add_parser("start", help="roda o serviço")
    comandos.add_parser("test", help="testa a conexão com o servidor")
    comandos.add_parser("status", help="mostra o que o serviço está fazendo")
    comandos.add_parser("config", help="grava o endereço e o token").add_argument("--url")
    saidas = comandos.add_parser("saida", help="texto para a barra")
    grupo = saidas.add_mutually_exclusive_group()
    grupo.add_argument("--waybar", dest="formato", action="store_const", const="waybar")
    grupo.add_argument("--genmon", dest="formato", action="store_const", const="genmon")
    saidas.add_argument("--seguir", action="store_true", help="continua imprimindo a cada mudança")
    definir = comandos.add_parser("definir", help="muda uma configuração, ex.: definir larguraBarra larga")
    definir.add_argument("chave")
    definir.add_argument("valor")
    comandos.add_parser("sincronia", help="adianta (+) ou atrasa (-) a letra, em ms").add_argument("milissegundos", type=int)
    comandos.add_parser("ritmo", help="letra mais rápida (+) ou mais lenta (-), em pontos percentuais; 0 volta ao automático").add_argument("percentual", type=float)
    comandos.add_parser("traduzir", help="traduz a música atual")
    comandos.add_parser("recarregar", help="busca a letra de novo")
    comandos.add_parser("posicao", help="move o applet do Cinnamon").add_argument("zona", choices=[*painel.ZONAS, "remover"])
    return analisador


def como_json(valor: str) -> str:
    try:
        json.loads(valor)
    except ValueError:
        return json.dumps(valor)
    return valor


def main() -> int:
    argumentos = montar_argumentos().parse_args()
    if argumentos.comando == "start":
        return iniciar()
    if argumentos.comando == "test":
        return testar()
    if argumentos.comando == "config":
        return configurar(argumentos.url)
    if argumentos.comando == "saida":
        return saida(argumentos.formato or "texto", argumentos.seguir or argumentos.formato == "waybar")
    if argumentos.comando == "posicao":
        painel.remover() if argumentos.zona == "remover" else painel.posicionar(argumentos.zona)
        return 0
    conexao = open_dbus_connection(bus="SESSION")
    try:
        if argumentos.comando == "status":
            estado = obter_estado(conexao)
            print(f"{estado['status']}\n{estado.get('musica', '')}\n{estado.get('texto', '')}".strip())
        if argumentos.comando == "definir":
            chamar(conexao, "DefinirPreferencia", "ss", (argumentos.chave, como_json(argumentos.valor)))
        if argumentos.comando == "sincronia":
            chamar(conexao, "AjustarSincronia", "i", (argumentos.milissegundos,))
        if argumentos.comando == "ritmo":
            chamar(conexao, "ZerarRitmo") if argumentos.percentual == 0 else chamar(conexao, "AjustarRitmo", "i", (round(argumentos.percentual * 10),))
        if argumentos.comando == "traduzir":
            chamar(conexao, "Traduzir")
        if argumentos.comando == "recarregar":
            chamar(conexao, "RecarregarLetra")
    except (DBusErrorResponse, TimeoutError):
        print("O serviço da letra não está rodando.")
        return 1
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit(0)
