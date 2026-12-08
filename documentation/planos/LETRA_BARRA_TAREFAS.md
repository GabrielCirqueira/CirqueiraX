# Plano — Letra da Música na Barra de Tarefas (M248)

> **Status**: planejado, nada implementado ainda. **Data**: 8 de dezembro de 2026.
> Base: aba **Tocando agora** ([LETRAS_MUSICA.md](../funcionalidades/LETRAS_MUSICA.md)), token da extensão ([YOUTUBE_MUSIC.md](../funcionalidades/YOUTUBE_MUSIC.md) seção 18, [AUTH.md](../stack/AUTH.md)) e agente de prints ([AGENTE.md](../funcionalidades/AGENTE.md)).

A ideia é mostrar a linha atual da música na barra de tarefas do Linux, com a pronúncia e a tradução opcionais. O menu da setinha teria configurações de tamanho, corte com "…", sincronia e outras, e o recurso deve funcionar em qualquer distribuição e em qualquer barra.

---

## 0. Visão geral

```
┌──────────────────────── COMPUTADOR ────────────────────────┐
│                                                            │
│  Spotify · Chrome/Firefox (YouTube Music) · VLC · …        │
│        │ MPRIS (D-Bus, padrão em todo Linux)                │
│        ▼                                                   │
│  cirqueirax-letra-painel  (serviço systemd do usuário)     │
│   • descobre o que toca e em que segundo                   │
│   • busca letra + pronúncia no servidor (com cache local)  │
│   • calcula a linha atual, aplica as configurações         │
│   • publica o texto pronto ──────────────┐                 │
│                                          ▼                 │
│     Cinnamon   GNOME   KDE   XFCE (genmon)   Waybar/Polybar│
│     applet     ext.    plasmoid  comando       módulo      │
└───────────────────────────┬────────────────────────────────┘
                            │ X-Letra-Token: cxlp_...
┌───────────────────────────▼──────── SERVIDOR ──────────────┐
│  /api/v1/letra-painel/*  → mesmos serviços da aba          │
│  (ObterLetraMusicaPronunciaService, TraduzirLetraMusica…)  │
│  Tokens por aparelho + preferências na conta               │
└────────────────────────────────────────────────────────────┘
```

**Princípio**: toda a lógica fica no **serviço local**, que é feito uma vez só. Cada barra recebe um **adaptador fino**, que só desenha o texto e abre o menu. Para saber o que está tocando, o serviço lê o MPRIS da própria máquina, sem consultar a API do Spotify. Assim não gasta cota e não corre risco de bloqueio ([LIMITE_SPOTIFY.md](../funcionalidades/LIMITE_SPOTIFY.md)).

---

## 1. Resumo do que muda

| Onde | Novo | Alterado |
| :--- | :--- | :--- |
| Backend | Token por aparelho (entidade, autenticador, usuário, controller), rotas `/api/v1/letra-painel/*`, preferências na conta, migration | `security.yaml`, `rate_limiter.yaml`, `ObterLetraMusicaPronunciaService` (letra sem `codigoFaixa`), build do Vite (pacote para download) |
| Programa local | Pasta `letra-painel/` (serviço em Python, CLI, instalador, systemd) | — |
| Adaptadores | Cinnamon, XFCE (genmon), Waybar/Polybar; depois GNOME e KDE | — |
| Site | Seção "Letra na barra de tarefas" em `/musica/gerenciar` (tutorial, tokens, preferências) | Aba **Tocando agora** (atalho para a seção) |
| Documentação | `funcionalidades/LETRA_PAINEL.md`, `letra-painel/README.md` | `AUTH.md`, `LETRAS_MUSICA.md`, `README.md`, `FUNCIONALIDADES_DO_SISTEMA.md`, `MELHORIAS.md`/`MELHORIAS_13.md` |

---

## 2. Backend

### 2.1 Token por aparelho (no mesmo modelo da extensão do YouTube Music)

**Como funciona hoje na extensão:** o token aparece uma vez, o banco guarda só o SHA-256, cada usuário tem até 5 ativos, a revogação vale na hora e o token só abre a rota da extensão.

**Novo:**

| Arquivo | Papel |
| :--- | :--- |
| `src/Entity/TokenLetraPainel.php` + `Repository` | `uuid`, `usuario`, `nome_aparelho` ("PC de casa"), `hash_token` (SHA-256), `criado_em`, `ultimo_uso_em`, `revogado_em`. Prefixo da chave: `cxlp_` |
| `src/Security/TokenLetraPainelAuthenticator.php` | Lê `X-Letra-Token`, só atua em `^/api/v1/letra-painel/`, calcula o hash e procura um token ativo. Também confere se o dono ainda tem a permissão `pronuncia`. Atualiza `ultimo_uso_em` no máximo 1 vez por minuto |
| `src/Security/LetraPainelUser.php` | Usuário autenticado com `ROLE_LETRA_PAINEL`, carregando o token e o dono |
| `src/Controller/Pronuncia/TokenLetraPainelController.php` | Com JWT (usado pelo site): `GET/POST /api/v1/pronuncia/letra-painel/tokens`, `DELETE …/tokens/{uuid}`. Limite de 5 ativos |
| `migrations/Version2026120…php` | Tabelas `token_letra_painel` e `preferencias_letra_painel` |

**Alterações:**

- `config/packages/security.yaml`: o autenticador novo entra antes do JWT nessa rota. `access_control` exige `ROLE_LETRA_PAINEL` em `^/api/v1/letra-painel`. Com isso, o JWT normal recebe 403 ali e o token do painel recebe 401 em qualquer outra rota, igual à extensão.
- `config/packages/rate_limiter.yaml`: limitador `letra_painel` (sugestão: 120 por minuto por token). O serviço local faz poucas chamadas, só na troca de música, mas o limite protege contra laço.

> Alternativa considerada: juntar extensão, agente e painel num único "token de aparelho com escopos". Fica para outra melhoria; copiar o modelo que já funciona é mais seguro agora.

### 2.2 Rotas do painel (`src/Controller/Pronuncia/LetraPainelController.php`)

Todas exigem `ROLE_LETRA_PAINEL`. **Reaproveitam os serviços da aba**, sem lógica nova de letra:

| Rota | Usa | Para quê |
| :--- | :--- | :--- |
| `GET /api/v1/letra-painel/status` | — | "Testar conexão" do instalador e do menu: devolve nome do dono e do aparelho |
| `GET /api/v1/letra-painel/letra` | `ObterLetraMusicaPronunciaService` | Mesmos parâmetros da aba (`codigoFaixa`, `titulo`, `artista`, `album`, `duracaoMs`) e o modo de pronúncia do mesmo jeito que a aba manda hoje (conferir no `MusicaPronunciaController`) |
| `POST /api/v1/letra-painel/letra/{uuid}/traducao` | `TraduzirLetraMusicaService` | Tradução sob demanda, salva no banco (não gasta DeepL de novo) |
| `GET/PUT /api/v1/letra-painel/preferencias` | `PreferenciasLetraPainelService` | Lê e salva as configurações da conta |

**Por que rotas separadas, e não liberar o token nas rotas atuais:** é o mesmo isolamento da extensão. Quem roubar o token só consegue ler letras da conta, e nada mais.

### 2.3 Letra sem `codigoFaixa`

Do Spotify, o MPRIS traz o id da faixa (`spotify:track:<id>` ou `/com/spotify/track/<id>`), o mesmo que a aba usa. Do navegador, nem sempre vem o `videoId`. Por isso:

- **Alteração** em `ObterLetraMusicaPronunciaService`: aceitar pedido sem `codigoFaixa` e gerar a chave `busca:{sha1(título normalizado | artista normalizado)}` com o `NormalizadorTituloMusica`. Assim a letra continua salva e reaproveitada.
- Se o MPRIS trouxer `xesam:url` com link do YouTube Music, o serviço local extrai o `videoId` e manda `yt:{videoId}`, igual à aba.

### 2.4 Preferências na conta

- `src/Entity/PreferenciasLetraPainel.php`: `usuario` (único), `config` (JSON), `atualizado_em`.
- `src/Service/Pronuncia/PreferenciasLetraPainelService.php`: guarda só as chaves conhecidas, com tipo e faixa validados (mesmo cuidado do `PresetAjusteImagem`: "o servidor só guarda chaves simples").
- Rotas com JWT para o site: `GET/PUT /api/v1/pronuncia/letra-painel/preferencias`.
- Valem para todos os PCs. O serviço local pode sobrescrever qualquer chave só naquela máquina (ex.: largura num monitor menor).

### 2.5 Pacote para download

- **Alteração** em `.tooling/frontend/vite.config.js`: empacotar `letra-painel/` em `/build/letra-painel/cirqueirax-letra-painel-<versão>.tar.gz` e publicar `/build/letra-painel/instalar.sh`, do mesmo jeito que o `.zip` da extensão.

---

## 3. Programa local `letra-painel/` (novo)

Em Python, como o agente de prints, aproveitando os mesmos padrões (`config.py`, `cliente.py` com novas tentativas, serviço systemd de usuário, comandos de CLI).

```text
letra-painel/
├── letra_painel.py              CLI: start, status, test, config, saida, install, uninstall
├── requirements.txt             jeepney (D-Bus em Python puro, sem compilar), requests
├── README.md
├── core/
│   ├── config.py                ~/.config/cirqueirax/letra-painel.env (URL, token; chmod 600)
│   ├── cliente.py               HTTP com X-Letra-Token, novas tentativas, 401 → estado "token recusado"
│   ├── mpris.py                 Players, metadados, posição e sinais
│   ├── cache.py                 Letras em ~/.cache/cirqueirax-letra-painel/ (repetidas funcionam offline)
│   ├── sincronia.py             Linha atual, antecipação, ajuste por música
│   ├── formatacao.py            Largura, "…", letreiro, duas linhas, alternância
│   ├── preferencias.py          Conta + ajustes locais
│   └── publicacao.py            Serviço D-Bus com.cirqueirax.LetraPainel + saídas de texto
├── adaptadores/
│   ├── cinnamon/letra-painel@cirqueirax/   metadata.json, applet.js, settings-schema.json
│   ├── xfce/                               instruções do genmon
│   ├── waybar/ e polybar/                  exemplos de módulo
│   ├── gnome/letra-painel@cirqueirax/      (fase 2) extension.js, prefs.js, metadata.json
│   └── kde/com.cirqueirax.letrapainel/     (fase 2) plasmoid QML
└── servico/
    ├── cirqueirax-letra-painel.service     systemd --user
    ├── instalar.sh
    └── desinstalar.sh
```

### 3.1 Como ele descobre a música (`mpris.py`)

1. Lista os nomes `org.mpris.MediaPlayer2.*` na sessão D-Bus e escolhe o player conforme a preferência: `auto` (o primeiro que estiver tocando), `spotify`, `navegador` ou um nome específico.
2. Lê `Metadata` (`xesam:title`, `xesam:artist`, `xesam:album`, `mpris:length` em µs, `mpris:trackid`, `xesam:url`) e `PlaybackStatus`.
3. Escuta os sinais `PropertiesChanged` (troca de música, pausa) e `Seeked` (avanço manual).
4. **Posição**: o MPRIS não avisa a posição sozinho. O serviço lê `Position` na troca de música, depois de `Seeked` e a cada ~2 s para corrigir. Entre uma leitura e outra, conta o tempo localmente, igual ao `posicaoAtualMs` do navegador.

### 3.2 Como ele mostra a linha (`sincronia.py` + `formatacao.py`)

- A linha ativa é a última com `inicioMs ≤ posição + antecipação + ajuste` (mesma regra do `LetraSincronizada`, antecipação padrão de 400 ms).
- Roda a cada 100 ms, mas **só publica quando o texto muda** (ou a cada passo do letreiro), para não gastar CPU nem redesenhar a barra à toa.
- Aplica largura, corte, modo de exibição e alternância antes de publicar, para que todos os adaptadores recebam o texto já pronto.
- Estados sem letra: "Nada tocando", "Música instrumental", "Sem letra" (mostra "Artista – Música" ou nada, conforme a configuração), "Token recusado", "Sem conexão (usando cache)".

### 3.3 Como ele entrega o texto (`publicacao.py`)

Há três formas, para cobrir qualquer barra:

| Forma | Quem usa | Formato |
| :--- | :--- | :--- |
| Serviço D-Bus `com.cirqueirax.LetraPainel` | Cinnamon, GNOME, KDE | Propriedades `Texto`, `Pronuncia`, `Traducao`, `Musica`, `Estado`; sinal `Mudou`; métodos `AjustarSincronia(ms)`, `DefinirPreferencia(chave, valor)`, `RecarregarLetra()` |
| `letra_painel.py saida --waybar` (fica rodando) | Waybar, i3blocks, Polybar | Uma linha JSON por mudança: `{"text", "tooltip", "class"}` |
| `letra_painel.py saida --genmon` (uma vez) | XFCE Generic Monitor e similares | `<txt>…</txt><tool>…</tool>` |

---

## 4. Adaptadores (as barras)

### Cinnamon (Linux Mint) — fase 1

- `applet.js` (JavaScript do próprio Cinnamon): rótulo na barra que escuta o sinal `Mudou` do D-Bus e troca o texto.
- **Menu da setinha** (`PopupMenu`): música atual e status; alternar Letra, Pronúncia e Tradução; botões de sincronia −0,5 s, +0,5 s e Zerar; "Recarregar letra"; "Configurações…".
- **Configurações…** abre a janela nativa do Cinnamon, gerada a partir do `settings-schema.json` (campos numéricos, listas e chaves liga/desliga). Ao mudar um campo, o applet chama `DefinirPreferencia` no serviço.
- Tooltip mostra pronúncia e tradução quando a barra mostra só a letra.

### XFCE / Waybar / Polybar — fase 1 (quase sem código)

- XFCE: adicionar o plugin **Generic Monitor** com o comando `letra_painel.py saida --genmon` e intervalo curto. O clique abre as configurações no site.
- Waybar/Polybar: módulo `custom` com `exec` apontando para `saida --waybar`. O instalador imprime o trecho de configuração pronto.

### GNOME e KDE — fase 2

- GNOME: extensão com `PanelMenu.Button` e `St.Label`, configurações em `prefs.js`. Cada versão do GNOME precisa estar listada no `metadata.json`. No Wayland, a extensão só carrega depois de sair e entrar na sessão.
- KDE Plasma: plasmoid em QML, com rótulo na barra, popup ao clicar e configurações em `config/main.xml` + `configGeneral.qml`. Instalação com `kpackagetool6`.

### Outras (MATE, LXQt, Budgie…)

Usam a saída `--genmon` quando a barra tem um plugin de comando. Se não tiver, ficam fora da primeira versão, e o tutorial diz isso.

---

## 5. Configurações

Ficam na conta, podem ser sobrescritas localmente e são editáveis pelo menu da barra ou pelo site.

| Chave | Valores | Padrão |
| :--- | :--- | :--- |
| `largura` | 20–200 caracteres | 60 |
| `textoLongo` | `reticencias`, `letreiro`, `duasLinhas` | `reticencias` |
| `velocidadeLetreiro` | 1–10 | 4 |
| `mostrar` | `letra`, `pronuncia`, `traducao`, `letraEPronuncia`, `alternar` | `letra` |
| `intervaloAlternar` | 1–10 s | 3 |
| `tooltip` | `pronunciaETraducao`, `nada` | `pronunciaETraducao` |
| `modoPronuncia` | `simples`, `clara`, `falaNatural` | igual ao site |
| `antecipacaoMs` | 0–2000 | 400 |
| `ajusteMs` | −10000 a +10000, **por música, só local** | 0 |
| `esconderPausado` | sim/não | sim |
| `semLetra` | `titulo`, `nada` | `titulo` |
| `player` | `auto`, `spotify`, `navegador`, nome do player | `auto` |
| `tamanhoFonte` | número (só nas barras que permitem) | da barra |

---

## 6. Site

**Novo** em `web/features/pronuncia/` (ou `web/features/musica/`, ao lado da seção da extensão):

| Arquivo | Papel |
| :--- | :--- |
| `components/SecaoLetraPainel.tsx` | Seção "Letra na barra de tarefas" em `/musica/gerenciar` |
| `components/TokensLetraPainel.tsx` | Dar nome ao aparelho, gerar (exibido uma vez, botão copiar), listar com último uso e revogar |
| `components/PreferenciasLetraPainel.tsx` | Mesmo formulário do menu da barra (para quem usa XFCE/Waybar e não tem janela própria) |
| `utils/tutorialLetraPainel.ts` | Passos por ambiente (no mesmo esquema do `tutorialHistoricoSpotify.ts`) |
| `hooks/useTokensLetraPainel.ts`, `hooks/usePreferenciasLetraPainel.ts` | React Query |
| `api.ts`, `types.ts` | Rotas e tipos novos |

**Tutorial na seção:**

1. Escolher o ambiente em abas: Cinnamon, GNOME, KDE, XFCE, Waybar/Polybar ou Outro. A tela mostra como descobrir o ambiente (`echo $XDG_CURRENT_DESKTOP`).
2. Gerar o token e copiar.
3. Copiar e rodar o comando de instalação (`curl -fsSL https://x.cirqueira.com/build/letra-painel/instalar.sh | bash`). O token é pedido pelo instalador, para não ficar no histórico do terminal. Também há a opção de baixar o `.tar.gz` e instalar à mão.
4. Adicionar à barra, com o passo específico de cada ambiente (no Cinnamon: botão direito na barra → Applets → "Letra CirqueiraX" → adicionar).
5. Tocar uma música e conferir o status no menu: "Conectado · lendo Spotify".
6. Atualizar (rodar o mesmo comando) e desinstalar.
7. Problemas comuns: token recusado, nenhum player encontrado, letra atrasada, GNOME pedindo para sair da sessão.

**Alterado:** a aba **Tocando agora** (`PainelMusicaTocando.tsx`) ganha o link "Ver a letra na barra de tarefas" para essa seção. A seção só aparece para quem tem a permissão `pronuncia`.

---

## 7. Instalador (`servico/instalar.sh`)

1. Confere Python 3.9+ e se existe sessão D-Bus.
2. Baixa o pacote do servidor e instala em `~/.local/share/cirqueirax/letra-painel/`, com venv próprio.
3. Pede a URL (padrão `https://x.cirqueira.com`) e o token, grava `~/.config/cirqueirax/letra-painel.env` com `chmod 600` e roda o `test`.
4. Instala e liga o serviço `systemctl --user enable --now cirqueirax-letra-painel`.
5. Detecta o ambiente por `$XDG_CURRENT_DESKTOP`, `$DESKTOP_SESSION`, `$SWAYSOCK` e `$HYPRLAND_INSTANCE_SIGNATURE` e instala o adaptador certo:
   - Cinnamon → copia para `~/.local/share/cinnamon/applets/`;
   - GNOME → `~/.local/share/gnome-shell/extensions/` + `gnome-extensions enable`;
   - KDE → `kpackagetool6 -i`;
   - XFCE/Waybar/Polybar → mostra o comando ou o trecho de configuração.
6. Pode ser rodado de novo para atualizar, sem pedir o token outra vez. O `desinstalar.sh` remove tudo, inclusive o serviço.

---

## 8. Testes

- **Backend** (container descartável com MySQL de teste): geração e limite de 5 tokens; revogação (passa a dar 401); token em outra rota (401); JWT na rota do painel (403); dono sem permissão `pronuncia` (403); letra com e sem `codigoFaixa`; preferências descartando chaves inválidas (422 para valores fora da faixa).
- **Serviço local**: testes de `sincronia.py` e `formatacao.py` (antecipação, ajuste, corte, letreiro); um player MPRIS falso dentro de `dbus-run-session` (troca, pausa, avanço); depois Spotify e YouTube Music reais no seu Mint.
- **Adaptadores**: o Cinnamon no seu Mint. XFCE e Waybar dá para testar numa VM ou num container com sessão gráfica. GNOME e KDE precisam de uma sessão real para validar.

---

## 9. Riscos

| Risco | Como tratar |
| :--- | :--- |
| Algum player informar a posição errada pelo MPRIS | Correção a cada ~2 s + ajuste manual. Plano B opcional (desligado por padrão): usar o `tocando-agora` do servidor, que gasta cota do Spotify |
| Navegador sem `videoId` no MPRIS | Busca por título e artista (seção 2.3) |
| Vários players tocando juntos | Preferência `player`; no `auto`, vale o que começou a tocar por último |
| GNOME muda a API a cada versão | Lista de versões no `metadata.json` e aviso no tutorial |
| Token salvo em texto no PC | `chmod 600`, escopo mínimo e revogação no site |

---

## 10. Ordem e estimativa

| Fase | Conteúdo | Estimativa |
| :--- | :--- | :--- |
| 1 | Backend: tokens, rotas, preferências, letra sem código | 1 dia |
| 2 | Serviço local (MPRIS, sincronia, formatação, D-Bus, saídas waybar/genmon) | 1–1,5 dia |
| 3 | Applet do Cinnamon com menu e configurações | 1 dia |
| 4 | Site (tutorial, tokens, preferências) + instalador + pacote no build | 1 dia |
| 5 | GNOME e KDE | 1–2 dias cada |
| — | Documentação (seção 1) | junto de cada fase |

**Primeira versão utilizável (fases 1–4): 4–5 dias**, com Cinnamon, XFCE e Waybar/Polybar funcionando.

---

## 11. Acréscimo: música em português e os três modos de pronúncia

- O servidor detecta o idioma de cada linha (palavras fora do dicionário, acentos e palavras típicas). Linhas sem pista seguem o idioma da maioria.
- Letra em português aparece pura, sem pronúncia nem tradução. Em letra misturada, só as linhas em inglês ganham pronúncia. Configurável: mostrar, esconder ou pronunciar mesmo assim.
- A resposta traz Simples, Clara e Fala natural de uma vez; o padrão é Simples.

## 12. Situação (08/12/2026)

Fases 1 a 4 implementadas (M248). GNOME e KDE (fase 5) ficam para depois. O que mudou em relação ao plano está em [LETRA_PAINEL.md](../funcionalidades/LETRA_PAINEL.md): os controllers ficaram em `src/Controller/LetraPainel/`, dono sem a permissão `pronuncia` recebe 401, o serviço lê o MPRIS a cada 0,5 s e não há testes no repositório (regra do projeto).
