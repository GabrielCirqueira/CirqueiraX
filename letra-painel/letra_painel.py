#!/usr/bin/env python3
from __future__ import annotations

import argparse
import getpass
import html
import json
import sys
import time

from jeepney import DBusAddress, new_method_call
from jeepney.io.blocking import open_dbus_connection
from jeepney.wrappers import DBusErrorResponse, unwrap_msg

from core import config
from core.cliente import Cliente, ErroCliente
from core.publicacao import CAMINHO, INTERFACE, NOME_BARRAMENTO, JaEstaRodando

INTERVALO_SAIDA_SEGUNDOS = 0.2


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
    texto = estado.get("texto", "")
    dica = estado.get("dica", "")
    if formato == "waybar":
        return json.dumps(
            {"text": html.escape(texto), "tooltip": html.escape(dica), "class": estado.get("estado", "")},
            ensure_ascii=False,
        )
    if formato == "genmon":
        return f"<txt>{html.escape(texto)}</txt>\n<tool>{html.escape(dica)}</tool>"
    return texto.replace("\n", "  ")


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
    except ErroCliente as erro:
        print(f"Falhou ({url}): {erro}")
        return 1
    print(f"Conectado a {url} como {dados['usuario']}, aparelho \"{dados['aparelho']}\".")
    return 0


def configurar(url: str | None) -> int:
    atual, token_atual = config.carregar_credenciais()
    url = url or atual
    token = getpass.getpass("Token (cxlp_..., Enter mantém o atual): ").strip() or token_atual
    caminho = config.salvar_credenciais(url, token)
    print(f"Configuração salva em {caminho}")
    return testar()


def iniciar() -> int:
    from core.servico import Servico

    try:
        Servico().rodar()
    except JaEstaRodando:
        print("O serviço já está rodando.")
        return 1
    return 0


def montar_argumentos() -> argparse.ArgumentParser:
    analisador = argparse.ArgumentParser(prog="cirqueirax-letra", description="Letra da música na barra de tarefas")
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
    definir = comandos.add_parser("definir", help="muda uma configuração, ex.: definir largura 40")
    definir.add_argument("chave")
    definir.add_argument("valor")
    comandos.add_parser("sincronia", help="adianta (+) ou atrasa (-) a letra, em ms").add_argument("milissegundos", type=int)
    comandos.add_parser("traduzir", help="traduz a música atual")
    comandos.add_parser("recarregar", help="busca a letra de novo")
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
    conexao = open_dbus_connection(bus="SESSION")
    try:
        if argumentos.comando == "status":
            estado = obter_estado(conexao)
            print(f"{estado['status']}\n{estado.get('musica', '')}\n{estado.get('texto', '')}".strip())
        if argumentos.comando == "definir":
            chamar(conexao, "DefinirPreferencia", "ss", (argumentos.chave, como_json(argumentos.valor)))
        if argumentos.comando == "sincronia":
            chamar(conexao, "AjustarSincronia", "i", (argumentos.milissegundos,))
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
