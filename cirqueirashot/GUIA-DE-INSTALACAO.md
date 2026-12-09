# CirqueiraX Shot — captura de tela com anotações para Linux Mint

Programa **independente** (não precisa do ClipV): congela a tela como no Windows, deixa
escolher a área e anotar por cima (pincel, marca-texto, linha, seta, retângulo, elipse,
texto, números e pixelar). Visual no padrão cirqueiraX (verde-água `#00ba9c`).

Feito e testado no **Linux Mint 22.1 Cinnamon (X11)**.

## Instalar em outro PC

1. Copie a pasta `CirqueiraShot` inteira para o outro computador.
2. Abra o terminal dentro da pasta e rode (**sem `sudo`**; se faltar pacote, ele pede a senha):

   ```bash
   bash install.sh
   ```
3. Aperte **Print**.

Para atualizar depois de mexer no código, rode `bash install.sh` de novo.

O instalador faz **Print**, **Shift+Print** e **Shift+Super+S** abrirem o Shot (no Cinnamon) e
guarda o que essas teclas faziam antes, para a desinstalação devolver. Em outros ambientes,
crie você mesmo um atalho para `~/.local/bin/cirqueirashot`.

## Como usar

A tela **congela na hora** (só escurece um pouco): vídeos e animações param e você escolhe
com calma. A barra de ferramentas fica **fixa e centralizada no topo**.

| Ação | Como |
|---|---|
| Escolher a área | arraste; ou clique numa janela para pegá-la inteira |
| Tela inteira do monitor | **Ctrl+A** (ou **Enter**/**Espaço** logo de cara) |
| Copiar (e salvar) | **Enter**, **Espaço**, **Ctrl+C** ou o botão verde **Copiar** |
| Salvar como… | **Ctrl+S** ou o botão de salvar |
| Desfazer / refazer | **Ctrl+Z** / **Ctrl+Y** |
| Cancelar | **Esc** |
| Ferramentas | **V** mover, **P** pincel, **H** marca-texto, **L** linha, **A** seta, **R** retângulo, **E** elipse, **T** texto, **N** número, **B** pixelar |

Ao copiar, a imagem vai para a área de transferência (é só colar com Ctrl+V) e, por padrão,
é salva em `~/Imagens/Capturas/AAAA-MM-DD_HH-MM-SS.png`. Se o **ClipV** estiver instalado,
a imagem também entra no histórico dele.

Obs.: o **pixelar** é aplicado na imagem final e não dá para reverter depois de copiada.

## Configurações

Arquivo `~/.config/cirqueirashot/config.json`:

- `shot_autosave`: `true`/`false` (salvar automaticamente em arquivo)
- `shot_dir`: pasta das capturas (vazio = `~/Imagens/Capturas`)

A cor e a espessura usadas por último são lembradas sozinhas.

## Problemas comuns

- **Print não abre o editor:** em *Configurações do sistema → Teclado → Atalhos →
  Atalhos personalizados*, confira "CirqueiraX Shot - Captura de tela" (ou o atalho que já
  existia, que passa a chamar `~/.local/bin/cirqueirashot`). Se o Shot falhar ao abrir, o atalho
  cai para o `gnome-screenshot`.
- **Não copia a imagem:** instale o `xclip` (`sudo apt install xclip`).
- **Ver erros:** rode `~/.local/bin/cirqueirashot` num terminal.
- **GNOME e Wayland não são suportados.**

## Desinstalar

```bash
bash uninstall.sh   # remove o programa e devolve as teclas de Print como estavam
```

As imagens já salvas em `Imagens/Capturas` são mantidas.

## O que tem na pasta

```
install.sh          instalador
uninstall.sh        desinstalador
desktop_setup.py    configura os atalhos de Print no Cinnamon
cirqueirashot/      o programa (Python + GTK): shot.py é o editor, themes.py o visual
```
