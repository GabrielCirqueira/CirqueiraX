# Letra na barra de tarefas (Linux)

Mostra na barra do Linux a linha atual da música, com pronúncia e tradução. Plano original: [planos/LETRA_BARRA_TAREFAS.md](../planos/LETRA_BARRA_TAREFAS.md).

## 1. Como usar

1. Em **Música > Gerenciar > Letra na barra de tarefas** (precisa da permissão `pronuncia`), gere um token para o computador.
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

- Na barra: capa do álbum (ou ícone do Spotify/YouTube), equalizador animado, linha atual com a pronúncia embaixo e barra de progresso da linha. A largura é fixa, para não empurrar os outros itens.
- Mouse: clique abre o menu, roda ajusta a sincronia, botão do meio pausa.
- Menu: capa, tempo, anterior/tocar/próxima, linha atual e próximas, o que mostrar, tipo de pronúncia e sincronia.
- Configurações em abas: Aparência, Letra e pronúncia, Sincronia e Avançado.
- Posição: `cirqueirax-letra posicao esquerda|centro|direita|remover`.

Quando não há letra, o applet diz o motivo (token recusado, sem conexão, sem letra sincronizada).

## 2. Como funciona

```
Player (Spotify, navegador) --MPRIS--> serviço local --X-Letra-Token--> CirqueiraX (letra e pronúncia)
                                            |
                                      D-Bus / saída de texto --> barra
```

- O serviço local lê a música e a posição pelo MPRIS. Não usa a API do Spotify, então não gasta cota.
- A letra vem das mesmas fontes da aba Tocando agora (LRCLIB e cache do banco). Sem código de faixa, a busca é por título e artista, sem os sufixos do tipo "(Official Video)".
- Cada linha vem com o idioma (`en`, `pt`, `outro`) e os três modos de pronúncia.
- A tradução (DeepL) só é pedida quando "mostrar" está em Tradução ou pelo botão "Traduzir esta música".
- Letras já vistas ficam em `~/.cache/cirqueirax-letra-painel/` e aparecem mesmo sem internet.

## 3. Configurações

Ficam na conta e chegam aos computadores em até um minuto. **Tamanho da letra** e **player**, quando mudados no próprio computador, valem só para ele; o visual do applet (largura, capa, animações) é só do computador. O ajuste de sincronia é por música e fica no computador.

Lista de chaves, valores aceitos e padrões: `src/Domain/LetraPainel/OpcoesPreferenciaLetraPainel.php`.

## 4. API

Token do aparelho (`X-Letra-Token: cxlp_...`), 120 pedidos por minuto:

| Rota | Uso |
| :--- | :--- |
| `GET /api/v1/letra-painel/status` | Testar o token |
| `GET /api/v1/letra-painel/letra` | `titulo`, `artista`, `codigoFaixa?`, `album?`, `duracaoMs?` |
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
| `cirqueirax-letra definir largura 40` | Muda uma configuração |
| `cirqueirax-letra sincronia 500` | Adianta a letra desta música (negativo atrasa) |
| `systemctl --user restart cirqueirax-letra-painel` | Reinicia o serviço |
| `bash ~/.local/share/cirqueirax-letra-painel/app/servico/desinstalar.sh` | Remove (`--tudo` apaga o token) |

## 6. Limites conhecidos

- Letras em espanhol costumam ser classificadas como português.
- Sem letra sincronizada, a barra mostra artista e música (ou nada).
- Se um player informar a posição errada, use o ajuste de sincronia.
- Pacote: gerado no build pelo plugin `pacoteLetraPainel` (`.tooling/frontend/vite.config.js`). Para publicar uma versão nova, mude `letra-painel/VERSAO`.
