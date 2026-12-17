# Funcionalidade: Serviços externos

Página `/servicos-externos` (menu lateral, qualquer usuário logado) que reúne tudo o que o CirqueiraX entrega para instalar nos computadores do usuário: o que é, como funciona, download, instalação, atualização e remoção.

---

## 1. Serviços listados

| Serviço | Tipo | Pasta no repositório | Pacote baixado |
| :--- | :--- | :--- | :--- |
| CirqueiraX — YouTube Music | Extensão do Chrome | `extensao/youtube-music/` | `build/extensao/cirqueirax-youtube-music-<versão>.zip` |
| YT Music Spotify Skin | Extensão do Chrome | `extensao/ytm-spotify-skin/` | `build/extensao/ytm-spotify-skin-<versão>.zip` |
| Lyrix (letra na barra) | Applet e serviço Linux | `letra-painel/` | `build/letra-painel/cirqueirax-letra-painel-<versão>.tar.gz` (e `instalar.sh`) |
| Agente de prints | Serviço (Windows, Linux, macOS, WSL2) | `agente/` | `build/ferramentas/cirqueirax-agente-<versão>.zip` |
| CirqueiraX Shot | Programa Linux (Cinnamon, X11) | `cirqueirashot/` | `build/ferramentas/cirqueirax-shot-<versão>.tar.gz` |
| MixerX | Programa Windows e Linux (Rust + Tauri) | repositório próprio | Releases do GitHub (`GabrielCirqueira/mixerX`) |
| ClipV | Programa e applet Linux (Cinnamon, X11) | `clipv/` | `build/ferramentas/cirqueirax-clipv-<versão>.tar.gz` |

Também aparecem, sem pacote: o histórico do YouTube Music feito pelo servidor e o Syncthing ([SYNCTHING.md](SYNCTHING.md)).

---

## 2. Como os pacotes são gerados

O `vite build` (`.tooling/frontend/vite.config.js`) emite os arquivos em `public/build/` (ignorado pelo Git; o deploy refaz tudo):

- `pacoteExtensoes`: zip das extensões, versão do `manifest.json`;
- `pacoteLetraPainel`: tar.gz do `letra-painel/` e o `instalar.sh` com a versão;
- `pacoteFerramentas`: `cirqueirashot/` e `clipv/` em tar.gz (dentro de `CirqueiraShot/` e `ClipV/`) e `agente/` em zip (dentro de `agente/`). Ficam de fora `.venv`, `node_modules`, `__pycache__`, `*.pyc`, `*.log` e todo `.env*` que não termine em `.example`.

A versão de cada item vem do arquivo `VERSAO` da pasta (`letra-painel/`, `agente/`, `cirqueirashot/`, `clipv/`) ou do `manifest.json` das extensões. A página lê os mesmos arquivos, então o botão de download e o pacote nunca saem de sincronia. **Ao mudar um desses programas, aumente o `VERSAO`.**

---

## 3. A página (`web/features/servicos-externos/`)

- `utils/servicosExternos.ts`: catálogo (`montarServicosExternos(origem)`), com resumo, funcionamento, recursos, requisitos, downloads, roteiros de instalação, atualização, remoção e avisos de cada serviço. Para incluir um serviço novo, acrescente um item aqui e gere o pacote no Vite.
- `components/`: `CartaoServicoExterno` (cartão com abas), `PassosInstalacao`, `BlocoComando` (comando com botão de copiar), `ListaMarcada`.
- Os atalhos "Gerar o token" levam a `/musica/gerenciar` (extensão do YouTube Music e Lyrix), onde os tokens são criados.

---

## 4. CirqueiraX Shot e ClipV

Dois programas Linux independentes (Python + GTK), instalados por `bash install.sh` sem `sudo`:

- **Shot**: captura de tela com anotações; Print, Shift+Print e Shift+Super+S abrem o editor; salva em `~/Imagens/Capturas`; config em `~/.config/cirqueirashot/config.json`. Desinstalar: `bash uninstall.sh` (devolve as teclas de Print).
- **ClipV**: histórico da área de transferência (Super+V) em SQLite, em `~/.local/share/clipv/`; applet `clipv@cirqueirax` na barra do Cinnamon; temas e configurações pela engrenagem. Desinstalar: `bash uninstall.sh` (mantém o histórico) ou `--apagar-historico`.

Nenhum dos dois acessa a rede. Os instaladores verificam e instalam os pacotes do sistema com `apt` (pedem a senha). Não suportam GNOME nem Wayland.

---

## 5. Visual da página e ícones

- A página mostra os serviços em **grade de cartões** (logo, nome com a letra de assinatura, versão, plataformas, resumo, **Baixar** e **Detalhes**), em dois grupos: Programas e Extensões. **Detalhes** abre uma janela com Como funciona, Como instalar e Atualizar e remover; `#id` na URL abre o serviço direto.
- Os logos vêm de `public/servicos/<id>.svg`, copiados de `documentation/branding/`. Ao mudar um ícone, atualize os dois lugares.
- O MixerX é distribuído pelo GitHub; o botão abre `https://github.com/GabrielCirqueira/mixerX/releases` em outra aba (`externo: true` no catálogo).
- Cada programa usa o ícone do guia de branding: PNGs das extensões, `cshot-logo.svg` (Shot), `clipv-logo.svg` e `clipv-symbolic.svg` (ClipV; o applet usa o simbólico na barra), `icon.png`/`icon.svg` nos applets e `agente/icones/`.
