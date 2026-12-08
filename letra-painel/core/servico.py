from __future__ import annotations

import json
import signal
import time
from concurrent.futures import Future, ThreadPoolExecutor

from jeepney.io.blocking import open_dbus_connection

from . import cache, capa, config, formatacao, mpris, sincronia
from .cliente import Cliente, PedidoRecusado, SemConexao, TokenRecusado
from .mpris import PREFIXO_MPRIS, Leitura, LeitorMpris
from .preferencias import CHAVES_DA_MAQUINA, Preferencias, valor_valido
from .publicacao import Publicador

PASSO_SEGUNDOS = 0.1
INTERVALO_LEITURA_SEGUNDOS = 0.5
ESPERA_TROCA_SEGUNDOS = 0.8
INTERVALO_PREFERENCIAS_SEGUNDOS = 60
INTERVALO_NOVA_TENTATIVA_SEGUNDOS = 15
INTERVALO_TOKEN_RECUSADO_SEGUNDOS = 60


class Servico:
    def __init__(self):
        self.preferencias = Preferencias()
        self.publicador = Publicador()
        self.leitor = LeitorMpris(open_dbus_connection(bus="SESSION"))
        self.executor = ThreadPoolExecutor(max_workers=2)
        self.executor_preferencias = ThreadPoolExecutor(max_workers=1)
        self.cliente = Cliente(*config.carregar_credenciais())
        self.relogio = sincronia.Relogio()
        self.leitura: Leitura | None = None
        self.faixa: str | None = None
        self.letra: dict | None = None
        self.pedido: tuple[str, Future] | None = None
        self.pedido_preferencias: Future | None = None
        self.traducao_pedida: str | None = None
        self.erro: str | None = None
        self.buscar_em: float | None = None
        self.proxima_leitura = 0.0
        self.proximas_preferencias = 0.0
        self.linha_atual = -2
        self.inicio_da_linha = 0.0
        self.publicado = ""
        self.capa_url = ""
        self.capa_arquivo = ""
        self.pedido_capa: tuple[str, Future] | None = None
        self.ativo = True

    def rodar(self) -> None:
        signal.signal(signal.SIGTERM, self._parar)
        signal.signal(signal.SIGINT, self._parar)
        while self.ativo:
            agora = time.monotonic()
            self._ler_player(agora)
            self._atualizar_preferencias(agora)
            self._buscar_letra(agora)
            self._receber_letra(agora)
            self._atualizar_capa()
            self._publicar(agora)
            self.publicador.atender(self._tratar, PASSO_SEGUNDOS)
        self.executor.shutdown(wait=False)
        self.executor_preferencias.shutdown(wait=False)

    def _parar(self, *_args) -> None:
        self.ativo = False

    def _ler_player(self, agora: float) -> None:
        if agora < self.proxima_leitura:
            return
        self.proxima_leitura = agora + INTERVALO_LEITURA_SEGUNDOS
        self.leitura = self.leitor.ler(self.preferencias.atuais()["player"])
        if self.leitura is None:
            self.faixa = None
            self.letra = None
            return
        if self.leitura.chave != self.faixa:
            self._trocar_faixa(agora)
        self.relogio.atualizar(self.leitura.posicao_ms, self.leitura.tocando, time.monotonic())

    def _trocar_faixa(self, agora: float) -> None:
        self.faixa = self.leitura.chave
        self.relogio.reiniciar()
        self.letra = cache.carregar(self.faixa)
        self.erro = None
        self.traducao_pedida = None
        self.linha_atual = -2
        self.buscar_em = agora + ESPERA_TROCA_SEGUNDOS

    def _buscar_letra(self, agora: float) -> None:
        if self.leitura is None or self.buscar_em is None or agora < self.buscar_em or self.pedido:
            return
        self.buscar_em = None
        parametros = {
            "codigoFaixa": self.leitura.codigo_faixa,
            "titulo": self.leitura.titulo,
            "artista": self.leitura.artista,
            "album": self.leitura.album,
            "duracaoMs": self.leitura.duracao_ms,
        }
        self.pedido = (self.faixa, self.executor.submit(self.cliente.letra, parametros))

    def _receber_letra(self, agora: float) -> None:
        if not self.pedido or not self.pedido[1].done():
            self._pedir_traducao()
            return
        faixa, futuro = self.pedido
        self.pedido = None
        try:
            letra = futuro.result()
        except TokenRecusado:
            self._falhar(faixa, "token", agora + INTERVALO_TOKEN_RECUSADO_SEGUNDOS)
            return
        except SemConexao:
            self._falhar(faixa, "conexao", agora + INTERVALO_NOVA_TENTATIVA_SEGUNDOS)
            return
        except PedidoRecusado:
            self._falhar(faixa, "pedido", None)
            return
        cache.salvar(faixa, letra)
        if faixa == self.faixa:
            self.letra = letra
            self.erro = None

    def _falhar(self, faixa: str, motivo: str, nova_tentativa: float | None) -> None:
        if faixa != self.faixa:
            return
        self.erro = motivo
        self.buscar_em = nova_tentativa
        if motivo == "token":
            self.cliente = Cliente(*config.carregar_credenciais())

    def _pedir_traducao(self, forcar: bool = False) -> None:
        letra = self.letra
        if self.pedido or not letra or letra.get("traduzida") or letra.get("idiomaPrincipal") == "pt":
            return
        quer = forcar or self.preferencias.atuais()["mostrar"] == "traducao"
        if not quer or not letra.get("linhas") or (self.traducao_pedida == letra["uuid"] and not forcar):
            return
        self.traducao_pedida = letra["uuid"]
        self.pedido = (self.faixa, self.executor.submit(self.cliente.traducao, letra["uuid"]))

    def _atualizar_preferencias(self, agora: float) -> None:
        if self.pedido_preferencias and self.pedido_preferencias.done():
            futuro, self.pedido_preferencias = self.pedido_preferencias, None
            if futuro.exception() is None:
                self.preferencias.receber_da_conta(futuro.result())
        if agora < self.proximas_preferencias or self.pedido_preferencias:
            return
        self.proximas_preferencias = agora + INTERVALO_PREFERENCIAS_SEGUNDOS
        self.pedido_preferencias = self.executor_preferencias.submit(self.cliente.preferencias)

    def _definir_preferencia(self, chave: str, valor_json: str) -> None:
        try:
            valor = json.loads(valor_json)
        except ValueError:
            return
        if not valor_valido(chave, valor) or self.preferencias.atuais()[chave] == valor:
            return
        if chave in CHAVES_DA_MAQUINA:
            self.preferencias.definir_na_maquina(chave, valor)
            self.proxima_leitura = 0.0
            return
        self.preferencias.definir_localmente_na_conta(chave, valor)
        self.pedido_preferencias = self.executor_preferencias.submit(self.cliente.salvar_preferencias, {chave: valor})

    def _tratar(self, metodo: str, argumentos: tuple):
        if metodo == "Obter":
            return json.dumps(self._estado(time.monotonic()), ensure_ascii=False)
        if metodo == "DefinirPreferencia":
            self._definir_preferencia(*argumentos)
        if metodo == "AjustarSincronia" and self.faixa:
            self.preferencias.ajustar(self.faixa, self.preferencias.ajuste(self.faixa) + argumentos[0])
        if metodo == "ZerarSincronia" and self.faixa:
            self.preferencias.ajustar(self.faixa, None)
        if metodo == "Controlar" and self.leitura:
            self.leitor.controlar(self.leitura.player, argumentos[0])
            self.proxima_leitura = 0.0
        if metodo == "Traduzir":
            self._pedir_traducao(forcar=True)
        if metodo == "RecarregarLetra" and self.faixa:
            self.cliente = Cliente(*config.carregar_credenciais())
            self.buscar_em = 0.0
            self.proximas_preferencias = 0.0
        return None

    def _atualizar_capa(self) -> None:
        url = self.leitura.capa_url if self.leitura else ""
        if url != self.capa_url:
            self.capa_url = url
            self.capa_arquivo = ""
            self.pedido_capa = (url, self.executor.submit(capa.obter, url)) if url else None
        if not self.pedido_capa or not self.pedido_capa[1].done():
            return
        pedida, futuro = self.pedido_capa
        self.pedido_capa = None
        if pedida == self.capa_url and futuro.exception() is None:
            self.capa_arquivo = futuro.result()

    def _publicar(self, agora: float) -> None:
        estado = self._estado(agora)
        estavel = {chave: valor for chave, valor in estado.items() if chave not in CHAVES_VOLATEIS}
        assinatura = json.dumps(estavel, ensure_ascii=False)
        if assinatura == self.publicado:
            return
        self.publicado = assinatura
        self.publicador.anunciar(json.dumps(estado, ensure_ascii=False))

    def _estado(self, agora: float) -> dict:
        preferencias = self.preferencias.atuais()
        base = {**ESTADO_VAZIO, "preferencias": preferencias}
        if self.leitura is None:
            situacao = "token" if not self.cliente.token else "nada"
            return {**base, "estado": situacao, "status": STATUS[situacao], "dica": STATUS[situacao]}
        musica = f"{self.leitura.artista} – {self.leitura.titulo}"
        player = self.leitura.player[len(PREFIXO_MPRIS):].split(".")[0]
        situacao, quadro = self._quadro(preferencias, musica, agora)
        if not self.leitura.tocando and preferencias["esconderPausado"]:
            situacao, quadro = "pausado", {**quadro, "texto": "", "principal": musica, "secundaria": "Pausado"}
        aviso = "" if situacao in ("tocando", "pausado") else STATUS[situacao]
        status = STATUS[situacao]
        if situacao in ("tocando", "pausado", "sem_letra", "instrumental"):
            status = f"{status} · lendo {player.capitalize()}"
        linha = quadro.pop("linha", None)
        return {
            **base,
            **quadro,
            "estado": situacao,
            "status": status,
            "aviso": aviso,
            "musica": musica,
            "titulo": self.leitura.titulo,
            "artista": self.leitura.artista,
            "player": player,
            "fonte": mpris.fonte(self.leitura),
            "capa": self.capa_arquivo,
            "tocando": self.leitura.tocando,
            "posicaoMs": self.relogio.posicao_ms(agora),
            "duracaoMs": self.leitura.duracao_ms,
            "dica": formatacao.dica(linha, musica, preferencias, aviso),
            "ajusteMs": self.preferencias.ajuste(self.faixa),
        }

    def _sem_linha(self, preferencias: dict, musica: str, situacao: str) -> tuple[str, dict]:
        mostrar = preferencias["semLetra"] == "titulo" or situacao in SITUACOES_COM_PROBLEMA
        marca = "⚠" if situacao in SITUACOES_COM_PROBLEMA else "♪"
        texto = formatacao.ajustar(f"{marca} {musica}", preferencias, 0) if mostrar else ""
        return situacao, {"texto": texto, "principal": musica if mostrar else "", "secundaria": STATUS[situacao] if mostrar else ""}

    def _quadro(self, preferencias: dict, musica: str, agora: float) -> tuple[str, dict]:
        letra = self.letra
        if self.erro == "token":
            return self._sem_linha(preferencias, musica, "token")
        if letra is None:
            situacao = {"conexao": "conexao", "pedido": "sem_letra"}.get(self.erro, "carregando")
            return self._sem_linha(preferencias, musica, situacao)
        if letra.get("situacao") == "instrumental":
            return self._sem_linha(preferencias, musica, "instrumental")
        if preferencias["outrosIdiomas"] == "esconder" and letra.get("idiomaPrincipal") != "en":
            return "escondida", {"texto": "", "principal": "", "secundaria": ""}
        linhas = letra.get("linhas") or []
        if letra.get("situacao") != "sincronizada" or not linhas:
            return self._sem_linha(preferencias, musica, "sem_letra")
        return "tocando", self._quadro_da_linha(preferencias, linhas, agora)

    def _quadro_da_linha(self, preferencias: dict, linhas: list[dict], agora: float) -> dict:
        antecipacao = int(preferencias["antecipacaoMs"])
        ajuste = self.preferencias.ajuste(self.faixa)
        posicao = self.relogio.posicao_ms(agora)
        indice = sincronia.indice_ativo(linhas, posicao, antecipacao, ajuste)
        if indice != self.linha_atual:
            self.linha_atual = indice
            self.inicio_da_linha = agora
        linha = linhas[indice] if indice >= 0 else None
        proximas = [item["texto"] for item in linhas[indice + 1 :] if item.get("texto")][:2]
        inicio = linhas[indice]["inicioMs"] if indice >= 0 else 0
        fim = linhas[indice + 1]["inicioMs"] if indice + 1 < len(linhas) else self.leitura.duracao_ms
        tempos = {
            "indiceLinha": indice,
            "linhaDuracaoMs": max(0, fim - inicio),
            "linhaDecorridoMs": max(0, posicao + antecipacao + ajuste - inicio),
            "proximas": proximas,
        }
        if linha is None or not linha.get("texto"):
            return {**tempos, "texto": "♪", "principal": "♪", "secundaria": ""}
        decorrido = agora - self.inicio_da_linha
        passo = int(decorrido * int(preferencias["velocidadeLetreiro"]))
        texto = formatacao.ajustar(formatacao.compor(linha, preferencias, decorrido), preferencias, passo)
        principal, secundaria = formatacao.partes_da_linha(linha, preferencias, decorrido)
        if preferencias["textoLongo"] == "letreiro" and preferencias["mostrar"] != "letraEPronuncia":
            principal = texto
        return {**tempos, "texto": texto, "principal": principal, "secundaria": secundaria, "linha": linha}


CHAVES_VOLATEIS = ("posicaoMs", "linhaDecorridoMs")
SITUACOES_COM_PROBLEMA = ("token", "conexao")
ESTADO_VAZIO = {
    "texto": "",
    "principal": "",
    "secundaria": "",
    "aviso": "",
    "dica": "",
    "musica": "",
    "titulo": "",
    "artista": "",
    "player": "",
    "fonte": "outro",
    "capa": "",
    "tocando": False,
    "posicaoMs": 0,
    "duracaoMs": 0,
    "indiceLinha": -1,
    "linhaDuracaoMs": 0,
    "linhaDecorridoMs": 0,
    "proximas": [],
    "ajusteMs": 0,
}
STATUS = {
    "nada": "Nenhum player tocando",
    "token": "Token recusado: instale de novo com um token novo",
    "conexao": "Sem conexão com o servidor",
    "carregando": "Buscando a letra",
    "tocando": "Conectado",
    "pausado": "Pausado",
    "sem_letra": "Sem letra sincronizada para esta música",
    "instrumental": "Música instrumental",
    "escondida": "Letra escondida: não é em inglês",
}
