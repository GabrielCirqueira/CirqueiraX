#!/usr/bin/env bash
set -euo pipefail

VERSAO="__VERSAO__"
URL="${CIRQUEIRAX_URL:-https://x.cirqueira.com}"
URL="${URL%/}"
BASE="${XDG_DATA_HOME:-$HOME/.local/share}"
CONFIG="${XDG_CONFIG_HOME:-$HOME/.config}"
DESTINO="$BASE/cirqueirax-letra-painel"
BINARIO="$HOME/.local/bin/cirqueirax-letra"
SERVICO="cirqueirax-letra-painel"
APPLET="letra-painel@cirqueirax"

avisar() { printf '\n%s\n' "$*"; }
falhar() { printf '\nErro: %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" -ne 0 ] || falhar "rode com o seu usuário, sem sudo."
command -v python3 >/dev/null || falhar "instale o python3."

TEMPORARIO="$(mktemp -d)"
trap 'rm -rf "$TEMPORARIO"' EXIT

ORIGEM=""
if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "$(dirname "${BASH_SOURCE[0]}")/../letra_painel.py" ]; then
  ORIGEM="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
fi

if [ -z "$ORIGEM" ]; then
  command -v curl >/dev/null || falhar "instale o curl."
  avisar "Baixando a versão $VERSAO de $URL"
  curl -fsSL "$URL/build/letra-painel/cirqueirax-letra-painel-$VERSAO.tar.gz" -o "$TEMPORARIO/pacote.tar.gz" || falhar "não consegui baixar o pacote."
  mkdir "$TEMPORARIO/app"
  tar -xzf "$TEMPORARIO/pacote.tar.gz" -C "$TEMPORARIO/app"
  ORIGEM="$TEMPORARIO/app"
fi

mkdir -p "$DESTINO" "$HOME/.local/bin"
if [ "$ORIGEM" != "$DESTINO/app" ]; then
  rm -rf "$DESTINO/app"
  cp -R "$ORIGEM" "$DESTINO/app"
fi

PYTHON="$(command -v python3)"
if ! "$PYTHON" -c 'import jeepney' 2>/dev/null; then
  avisar "Preparando o ambiente Python"
  python3 -m venv "$DESTINO/venv" || falhar "instale o suporte a venv (sudo apt install python3-venv) ou o pacote python3-jeepney, e rode de novo."
  "$DESTINO/venv/bin/pip" install --quiet -r "$DESTINO/app/requirements.txt" || falhar "não consegui instalar a dependência jeepney."
  PYTHON="$DESTINO/venv/bin/python"
fi

printf '#!/bin/sh\nexec "%s" -B "%s/app/letra_painel.py" "$@"\n' "$PYTHON" "$DESTINO" > "$BINARIO"
chmod +x "$BINARIO"

if [ ! -f "$CONFIG/cirqueirax/letra-painel.env" ]; then
  avisar "Gere um token no site: Música > Gerenciar > Letra na barra de tarefas"
  if [ -r /dev/tty ] && "$BINARIO" config --url "$URL" </dev/tty; then
    :
  else
    avisar "Token não confirmado. Rode depois: cirqueirax-letra config --url $URL"
  fi
fi

if systemctl --user show-environment >/dev/null 2>&1; then
  mkdir -p "$CONFIG/systemd/user"
  cp "$DESTINO/app/servico/$SERVICO.service" "$CONFIG/systemd/user/$SERVICO.service"
  systemctl --user daemon-reload
  systemctl --user enable --quiet "$SERVICO"
  systemctl --user restart "$SERVICO"
  avisar "Serviço ativo (inicia junto com a sessão)."
else
  mkdir -p "$CONFIG/autostart"
  printf '[Desktop Entry]\nType=Application\nName=CirqueiraX Letra na barra\nExec=%s start\nX-GNOME-Autostart-enabled=true\n' "$BINARIO" > "$CONFIG/autostart/$SERVICO.desktop"
  pkill -u "$(id -u)" -f "letra_painel.py start" 2>/dev/null && sleep 1 || true
  nohup "$BINARIO" start >/dev/null 2>&1 &
  avisar "Sem systemd de usuário: o serviço foi iniciado e ficou na inicialização automática."
fi

AMBIENTE="$(printf '%s %s' "${XDG_CURRENT_DESKTOP:-}" "${DESKTOP_SESSION:-}" | tr '[:upper:]' '[:lower:]')"
[ -z "${SWAYSOCK:-}" ] || AMBIENTE="$AMBIENTE sway"
[ -z "${HYPRLAND_INSTANCE_SIGNATURE:-}" ] || AMBIENTE="$AMBIENTE hyprland"

case "$AMBIENTE" in
  *cinnamon*)
    mkdir -p "$BASE/cinnamon/applets"
    rm -rf "${BASE:?}/cinnamon/applets/$APPLET"
    cp -R "$DESTINO/app/adaptadores/cinnamon/$APPLET" "$BASE/cinnamon/applets/$APPLET"
    avisar "Cinnamon: botão direito no painel > Applets > Letra na barra (CirqueiraX) > botão +."
    avisar "Se estiver atualizando, reinicie o Cinnamon com Ctrl+Alt+Esc."
    ;;
  *xfce*)
    avisar "XFCE:"
    cat "$DESTINO/app/adaptadores/xfce/genmon.txt"
    ;;
  *sway*|*hyprland*)
    avisar "Waybar: adicione este módulo à configuração e \"custom/letra\" à lista de módulos:"
    cat "$DESTINO/app/adaptadores/waybar/modulo.jsonc"
    ;;
  *)
    avisar "Ainda não há adaptador pronto para este ambiente (GNOME e KDE ficam para depois)."
    avisar "Polybar:"
    cat "$DESTINO/app/adaptadores/polybar/modulo.ini"
    ;;
esac

avisar "Pronto. Confira com: $BINARIO status"
avisar "Para remover: bash $DESTINO/app/servico/desinstalar.sh"
