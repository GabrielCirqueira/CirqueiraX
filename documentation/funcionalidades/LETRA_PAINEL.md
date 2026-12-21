# Lyrix: letra na barra de tarefas (Linux)

> Nome de exibição: **Lyrix** (antes "Letra na barra"). Os nomes internos (pasta `letra-painel`, UUID `letra-painel@cirqueirax`, comando `cirqueirax-letra`, rotas `/api/v1/letra-painel`) não mudaram, para o applet instalado continuar sendo reconhecido na atualização.

Mostra na barra do Linux a linha atual da música, com pronúncia e tradução. Plano original: [planos/LETRA_BARRA_TAREFAS.md](../planos/LETRA_BARRA_TAREFAS.md).

## 1. Como usar

1. Em **Música > Gerenciar > Lyrix** (precisa da permissão `pronuncia`), gere um token para o computador.
2. No Linux, rode o comando que a página mostra, sem `sudo`:
   `curl -fsSL https://SEU_SITE/build/letra-painel/instalar.sh | CIRQUEIRAX_URL=https://SEU_SITE bash`
3. Cole o token (Ctrl+Shift+V). O instalador confirma com o servidor e pede de novo se for recusado. Rodar o comando outra vez atualiza.

A aba **Tocando agora** tem um link direto para essa seção.

| Ambiente | Item na barra |
| :--- | :--- |
| Cinnamon (Linux Mint) | Applet colocado à esquerda do painel pelo instalador (ver abaixo) |
| XFCE | Plugin "Monitor genérico" com `cirqueirax-letra saida --genmon` |
| Waybar | Módulo `custom/letra` (`adaptadores/waybar/modulo.jsonc`) |
| Polybar | Módulo `custom/script` (`adaptadores/polybar/modulo.ini`) |
| GNOME e KDE | Ainda sem adaptador |

### Applet do Cinnamon

Visual "Karaokê + próxima linha" (especificação: [planos/LETRA_BARRA_KARAOKE.md](../planos/LETRA_BARRA_KARAOKE.md)).

- Na barra: capa, linha atual pintando e a próxima apagada, em largura fixa. Por padrão a pronúncia substitui a letra nas linhas em inglês; português mostra a letra.
- Liga e desliga: capa, ícone do player, equalizador, próxima linha, karaokê, barra da linha, barra da música, nome da música, tempo, botões na barra, fundo, negrito, EN/PT, contagem e sumir na pausa.
- Texto da linha: letra, pronúncia, letra com pronúncia, tradução, letra com tradução ou alternando.
- Tamanho e estilo: largura (três opções ou em pixels), tamanho da letra e da próxima, cor, alinhamento, animação e o que fazer quando a linha não cabe.
- Menu: player (capa, tempo, anterior/pausar/próxima) e as abas Letra, O que mostrar e Aparência. Configurações completas em cinco páginas.
- Mouse: clique abre o menu, roda ajusta a sincronia, Ctrl + roda muda o volume. Ctrl + clique e botão do meio fazem o que as opções `acaoCtrlClique` e `acaoCliqueMeio` mandarem (pausar, próxima, anterior ou nada; padrão pausar).
- Peças da barra: capa, ícone, equalizador, tempo, botões anterior/pausar/próxima e o botão de pausa (`botaoPausa`) ficam no lado escolhido (`posicaoControles`, `posicaoPausa`, `posicaoCapa`, `posicaoIcone`, `posicaoEqualizador`, `posicaoTempo`: esquerda ou direita). Na aba Posições do menu, na página do applet e na página de configuração do site.
- Tradução embaixo (`traducaoAbaixo`): em músicas em inglês mostra a tradução numa linha menor abaixo da letra original, junto com qualquer modo que mostre a letra ou a pronúncia; em painel baixo (menos de 32 px) a original nunca é trocada pela tradução. A linha de baixo (tradução ou pronúncia) tem tamanho (`tamanhoEmbaixo`, 0 = automático) e cor (`corEmbaixo`) próprios.
- Cantos do fundo (`arredondamento`) e, na aba Fila, quantas músicas mostrar (`itensDaFila`) e se mostra capas (`capasNaFila`).
- Volume: barra no menu e botão de silenciar. Muda o volume do player no mixer do Linux (`pactl`, pacote `pulseaudio-utils`), não o volume geral nem a barra dentro do Spotify. Só aparece enquanto o player tem som aberto.
- Avançar e voltar: a barra de tempo do menu aceita clique e arraste, e clicar numa linha da letra leva a música até ela. O serviço tenta `SetPosition` e depois `Seek`; se o Spotify ignorar, usa `POST /api/v1/letra-painel/posicao` (exige Premium).
- Fila: aba **Fila** com até 20 músicas, só com Spotify, lida de `GET /api/v1/letra-painel/fila` ao abrir a aba e ao trocar de música. Ao escolher uma, o servidor tenta ir direto (`POST /api/v1/letra-painel/fila/tocar`: playlist, álbum ou curtidas a partir da faixa, exige Premium). Se não der, o serviço avança faixa por faixa no player local com o som do player silenciado e o devolve ao chegar.
- Posição: `cirqueirax-letra posicao esquerda|centro|direita|remover`.

| Estado (`estado`) | O que aparece |
| :--- | :--- |
| `buscando` | Título e três pontos |
| `intro` | Música, EN/PT e contagem até a primeira linha |
| `linha` | Linha pintando e a próxima |
| `instrumental` | Barra de espera e a próxima linha |
| `pausado` | Ícone de pausa e texto apagado |
| `semLetra` | Música e a etiqueta "sem letra" (ou "só texto", quando a letra existe mas não tem tempo) |
| `erro` | "token recusado", "sem conexão" ou "erro no servidor" |

## 2. Como funciona

```
Player (Spotify, navegador) --MPRIS--> serviço local --X-Letra-Token--> CirqueiraX (letra e pronúncia)
                                            |
                                      D-Bus / saída de texto --> barra
```

- O serviço local lê a música e a posição pelo MPRIS. Não usa a API do Spotify, então não gasta cota.
- A letra vem das mesmas fontes da aba Tocando agora (LRCLIB e cache do banco). Sem código de faixa, a busca é por título e artista, sem os sufixos do tipo "(Official Video)".
- Cada linha vem com o idioma (`en`, `pt`, `outro`) e os três modos de pronúncia.
- A tradução (DeepL) só é pedida pelo item "Traduzir esta música" e aparece ao passar o mouse.
- O serviço publica o estado em JSON pelo método `Obter` e pelo sinal `Mudou` (nas mudanças e a cada 2 s para corrigir a posição). O applet pinta a linha sozinho, a cada 50 ms.
- Waybar e XFCE recebem a linha pintada com marcação Pango; o Polybar recebe texto simples.
- Letras já vistas ficam em `~/.cache/cirqueirax-letra-painel/` e aparecem mesmo sem internet.

### Músicas do YouTube normal (slowed, sped up)

No YouTube comum o player só informa o título do vídeo e o **canal**, não o artista. Quando o player dá o endereço (`www.youtube.com`) o serviço manda `origem=video`; o Chromium no Linux não dá, e então manda `origem=navegador`. Em ambos o servidor (`InterpretadorTituloVideo`) lê o título:

- Limpa o que não faz parte da música: letras estilizadas em Unicode, emojis, `(slowed + reverb)`, `[ lyrics ]`, `// Perfectly Slowed`, `(Official Video)`, `ft. Fulano` solto etc.
- Separa `Artista - Música`. Como há títulos `Música - Artista`, tenta as duas ordens; sem hífen, usa o canal como artista e depois busca só pelo título.
- Detecta **versão mais lenta** (`slowed`, `slow down`, `daycore`) ou **mais rápida** (`sped up`, `speed up`, `nightcore`) e busca no LRCLIB **sem a trava de duração** (±4 s) que bloqueava essas versões. Entre as letras encontradas, escolhe a duração mais repetida (a original de estúdio), só aceitando razões plausíveis (0,5 a 0,99 para lenta, 1,01 a 2,0 para rápida).
- Guarda na letra `versaoAlterada` e `duracaoOriginalMs` (colunas novas em `letra_musica_pronuncia`).

**Ritmo da letra.** O serviço divide a duração original pela duração que está tocando (ex.: original 4:33, slowed 5:33 → ×0,82) e multiplica a posição por esse número antes de achar a linha. Só vale quando o título indica versão alterada, a razão está entre 0,4 e 2,5 e difere de 1 em mais de 1,5%; fora disso o ritmo é ×1 (Spotify e músicas normais não mudam). O ritmo automático é uma estimativa: caudas de reverb, introduções e trechos repetidos mudam a duração sem mudar a velocidade, então existe o ajuste manual:

- Menu do applet, aba **Letra**: "Velocidade da letra", com mais lenta/mais rápida 5% e 1% e **Automática**. Mostra `×0,82 · versão mais lenta detectada · ajuste +2,0%`.
- Shift + roda do mouse na barra: ±1%.
- Comando: `cirqueirax-letra ritmo 2` (+2 pontos percentuais), `cirqueirax-letra ritmo -1`, `cirqueirax-letra ritmo 0` (volta ao automático).
- O ajuste é por música e fica só neste computador, como a sincronia (que continua separada: soma ou subtrai segundos depois do ritmo).

## 3. Configurações

Ficam na conta e chegam aos computadores em até um minuto. **Largura**, **tamanhos** e **player**, quando mudados no próprio computador, valem só para ele. O ajuste de sincronia é por música e fica no computador. Preferências salvas antes da M251 são convertidas na leitura (`ConversorPreferenciasLetraPainel`).

Lista de chaves, valores aceitos e padrões: `src/Domain/LetraPainel/OpcoesPreferenciaLetraPainel.php`.

## 4. API

Token do aparelho (`X-Letra-Token: cxlp_...`), 120 pedidos por minuto:

| Rota | Uso |
| :--- | :--- |
| `GET /api/v1/letra-painel/status` | Testar o token |
| `GET /api/v1/letra-painel/letra` | `titulo`, `artista`, `codigoFaixa?`, `album?`, `duracaoMs?`, `origem?` (`video`: YouTube normal, onde `artista` é o canal; `navegador`: player de navegador sem endereço da página, como o Chromium no Linux, e o servidor só trata como vídeo se o título tiver `Artista - Música` ou marca de slowed/sped up; `outro`). A resposta traz `versaoAlterada` (`mais_lenta`, `mais_rapida` ou `null`) e `duracaoOriginalMs` |
| `POST /api/v1/letra-painel/letra/{uuid}/traducao` | Traduzir |
| `GET` / `PUT /api/v1/letra-painel/preferencias` | Ler e salvar |

Pelo site (JWT e permissão `pronuncia`): `/api/v1/pronuncia/letra-painel/{tokens,preferencias}`.

O token só vale nas rotas do painel. São até 5 aparelhos por usuário, guardados como SHA-256 e revogáveis na hora. Token revogado ou dono sem a permissão recebe 401.

## 5. Comandos no computador

| Comando | O que faz |
| :--- | :--- |
| `cirqueirax-letra status` | Mostra o que está acontecendo |
| `cirqueirax-letra test` | Testa o token |
| `cirqueirax-letra config --url URL` | Troca o endereço ou o token |
| `cirqueirax-letra definir larguraBarra larga` | Muda uma configuração |
| `cirqueirax-letra sincronia 500` | Adianta a letra desta música (negativo atrasa) |
| `cirqueirax-letra ritmo 2` | Deixa a letra desta música 2% mais rápida (negativo, mais lenta; `0` volta ao automático) |
| `systemctl --user restart cirqueirax-letra-painel` | Reinicia o serviço |
| `bash ~/.local/share/cirqueirax-letra-painel/app/servico/desinstalar.sh` | Remove (`--tudo` apaga o token) |

## 6. Limites conhecidos

- Letras em espanhol costumam ser classificadas como português.
- Sem letra sincronizada, a barra mostra artista e música (ou nada).
- **Letra só com texto** (sem tempo, como as de algumas músicas do LRCLIB): a barra mostra a etiqueta **só texto** no lugar de "sem letra"; a dica do mouse traz as primeiras 14 linhas (com a pronúncia ou tradução escolhida em "Mostrar na barra") e a aba **Letra** do menu mostra o texto inteiro, rolável, com o aviso "Letra sem tempo: ela não acompanha a música". O applet não tenta adivinhar a linha atual. O estado `letraSimples` (lista de `{texto, embaixo}`, até 400 linhas) vem de `quadro.texto_sem_tempo`.
- Se um player informar a posição errada, use o ajuste de sincronia.
- YouTube normal: remixes e mashups com nome próprio ("Bloody Mary, but a more powerful version") não existem no LRCLIB; vídeos sem artista no título dependem de a letra ter o mesmo nome em outra faixa; versões em loop não têm duração proporcional, então o ritmo automático pode errar e pede o ajuste manual.
- Pacote: gerado no build pelo plugin `pacoteLetraPainel` (`.tooling/frontend/vite.config.js`). Para publicar uma versão nova, mude `letra-painel/VERSAO`.
