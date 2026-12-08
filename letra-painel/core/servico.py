from __future__ import annotations

import json
import signal
import time
from concurrent.futures import Future, ThreadPoolExecutor

from jeepney.io.blocking import open_dbus_connection

from . import cache, config, formatacao, sincronia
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
        if metodo == "Traduzir":
            self._pedir_traducao(forcar=True)
        if metodo == "RecarregarLetra" and self.faixa:
            self.cliente = Cliente(*config.carregar_credenciais())
            self.buscar_em = 0.0
            self.proximas_preferencias = 0.0
        return None

    def _publicar(self, agora: float) -> None:
        estado = json.dumps(self._estado(agora), ensure_ascii=False)
        if estado == self.publicado:
            return
        self.publicado = estado
        self.publicador.anunciar(estado)

    def _estado(self, agora: float) -> dict:
        preferencias = self.preferencias.atuais()
        base = {"preferencias": preferencias, "ajusteMs": 0, "musica": "", "player": "", "texto": "", "dica": ""}
        if self.leitura is None:
            situacao = "token" if not self.cliente.token else "nada"
            return {**base, "estado": situacao, "status": STATUS[situacao], "dica": STATUS[situacao]}
        musica = f"{self.leitura.artista} – {self.leitura.titulo}"
        player = self.leitura.player[len(PREFIXO_MPRIS):].split(".")[0]
        situacao, texto, linha = self._situacao_e_texto(preferencias, musica, agora)
        if not self.leitura.tocando and preferencias["esconderPausado"]:
            situacao, texto = "pausado", ""
        status = STATUS[situacao]
        if situacao in ("tocando", "pausado", "sem_letra", "instrumental"):
            status = f"{status} · lendo {player.capitalize()}"
        return {
            **base,
            "estado": situacao,
            "status": status,
            "musica": musica,
            "player": player,
            "texto": texto,
            "dica": formatacao.dica(linha, musica, preferencias),
            "ajusteMs": self.preferencias.ajuste(self.faixa),
        }

    def _situacao_e_texto(self, preferencias: dict, musica: str, agora: float) -> tuple[str, str, dict | None]:
        sem_letra = musica if preferencias["semLetra"] == "titulo" else ""
        letra = self.letra
        if letra is None:
            situacao = {"token": "token", "conexao": "conexao", "pedido": "sem_letra"}.get(self.erro, "carregando")
            return situacao, formatacao.ajustar(sem_letra, preferencias, 0), None
        if letra.get("situacao") == "instrumental":
            return "instrumental", formatacao.ajustar(sem_letra, preferencias, 0), None
        if preferencias["outrosIdiomas"] == "esconder" and letra.get("idiomaPrincipal") != "en":
            return "tocando", "", None
        linhas = letra.get("linhas") or []
        if letra.get("situacao") != "sincronizada" or not linhas:
            return "sem_letra", formatacao.ajustar(sem_letra, preferencias, 0), None
        indice = sincronia.indice_ativo(
            linhas,
            self.relogio.posicao_ms(agora),
            int(preferencias["antecipacaoMs"]),
            self.preferencias.ajuste(self.faixa),
        )
        if indice != self.linha_atual:
            self.linha_atual = indice
            self.inicio_da_linha = agora
        linha = linhas[indice] if indice >= 0 else None
        if linha is None or not linha.get("texto"):
            return "tocando", "♪", None
        decorrido = agora - self.inicio_da_linha
        passo = int(decorrido * int(preferencias["velocidadeLetreiro"]))
        texto = formatacao.compor(linha, preferencias, decorrido)
        return "tocando", formatacao.ajustar(texto, preferencias, passo), linha


STATUS = {
    "nada": "Nenhum player tocando",
    "token": "Token recusado ou não configurado",
    "conexao": "Sem conexão com o servidor",
    "carregando": "Buscando a letra",
    "tocando": "Conectado",
    "pausado": "Pausado",
    "sem_letra": "Sem letra sincronizada",
    "instrumental": "Música instrumental",
}
