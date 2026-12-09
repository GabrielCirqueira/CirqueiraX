# ClipV — o "Win+V" para Linux Mint

**Histórico** de tudo o que você copia: textos, links, cores, imagens e arquivos (**Super+V**).

> A captura de tela com anotações é outro programa, o **CirqueiraX Shot**, na pasta
> `CirqueiraShot` (com instalador e guia próprios). Os dois se completam: tudo que o Shot
> copia entra no histórico do ClipV, e o ícone de câmera do ClipV abre o Shot.

Feito e testado no **Linux Mint 22.1 Cinnamon (X11)**. A instalação completa
(ícone na barra + Super+V automático) é para o Cinnamon.

## Instalar em outro PC

1. Copie a pasta `ClipV` inteira para o outro computador (pendrive, nuvem etc.).
2. Abra o terminal dentro da pasta (botão direito → *Abrir no terminal*).
3. Rode:

   ```bash
   bash install.sh
   ```

   **Não use `sudo`.** Se faltar algum pacote, o script pede a senha sozinho
   (precisa de internet nesse caso).
4. Copie qualquer coisa e aperte **Super+V** (tecla Windows + V).

Para atualizar depois de mexer no código, rode `bash install.sh` de novo.
O histórico é preservado.

## Como usar

| Ação | Como |
|---|---|
| Abrir / fechar | **Super+V** ou clique no ícone na barra |
| Colar um item | clique nele, ou setas + **Enter** |
| Colar sem formatação | **Shift+Enter** |
| Colar um dos 9 primeiros | **Ctrl+1** … **Ctrl+9** |
| Buscar | é só começar a digitar (vasculha todo o histórico) |
| Trocar de filtro | **Tab** / **Shift+Tab** |
| Fixar no topo | ícone de alfinete ou **Ctrl+P** |
| Apagar para sempre | ícone de lixeira ou **Del** |
| Fechar | **Esc** ou clicar fora |

Botão direito no ícone da barra: abrir, pausar, limpar lista e configurações.

## Configurações

Engrenagem na janela: tema (**cirqueiraX escuro** é o padrão; também Escuro, Claro,
Meia-noite, Preto puro e Seguir o sistema), cor de destaque (padrão **#00ba9c**), tamanho da
janela, máximo de itens na lista, mostrar ou não imagens, guardar ou não imagens, colar
automaticamente e pausar a captura do histórico.

## Onde fica o histórico

`~/.local/share/clipv/`

- `history.db` — banco SQLite com tudo (tabela `items`; cada cópia, com data,
  na tabela `events`)
- `images/` — as imagens em PNG

Nada é apagado automaticamente. O "máximo de itens" só limita o que a lista
mostra. **Limpar lista** apenas esconde: a busca ainda encontra. Só a lixeira
e **Apagar tudo** removem de verdade.

Para levar o histórico a outro PC, copie essa pasta (com o ClipV fechado:
`~/.local/bin/clipv quit`).

## Privacidade

O histórico fica **sem criptografia** no seu disco (só o seu usuário lê) e nada
é enviado para a internet. Senhas copiadas de gerenciadores que marcam o
conteúdo como secreto (ex.: KeePassXC) são ignoradas. Senhas copiadas de
navegadores, terminais ou arquivos **são gravadas**: pause a captura antes ou
apague o item na lixeira.

## Comandos

```bash
~/.local/bin/clipv            # inicia o serviço
~/.local/bin/clipv show       # abre a janela
~/.local/bin/clipv settings   # configurações
~/.local/bin/clipv pause      # pausa/retoma
~/.local/bin/clipv quit       # encerra
```

## Problemas comuns

- **Super+V não abre:** em *Configurações do sistema → Teclado → Atalhos →
  Atalhos personalizados*, confira "ClipV" (comando `~/.local/bin/clipv-toggle`,
  com o caminho completo).
- **Ícone não apareceu:** botão direito na barra → *Applets* → adicione
  "ClipV - Área de transferência".
- **Não cola sozinho:** em alguns programas (terminal dentro de editor, por
  exemplo) use Ctrl+Shift+V; o item já está copiado.
- **Ver erros:** `~/.local/bin/clipv quit; ~/.local/bin/clipv` num terminal.
- **Outros ambientes (XFCE, MATE):** o script ativa um ícone na bandeja; crie o
  atalho Super+V manualmente. GNOME e Wayland não são suportados.

## Desinstalar

```bash
bash uninstall.sh                     # mantém o histórico
bash uninstall.sh --apagar-historico  # remove tudo
```

## O que tem na pasta

```
install.sh          instalador
uninstall.sh        desinstalador
desktop_setup.py    coloca o ícone na barra e cria o atalho
clipv/              o programa (Python + GTK)
applet/             ícone da barra do Cinnamon
clipv/themes.py     temas e cores (verde cirqueiraX #00ba9c)
```
