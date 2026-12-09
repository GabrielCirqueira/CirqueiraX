#!/usr/bin/env bash
set -euo pipefail

VERSAO="__VERSAO__"
URL="${CIRQUEIRAX_URL:-https://x.cirqueira.com}"
URL="${URL%/}"
POSICAO="${LETRA_POSICAO:-esquerda}"
BASE="${XDG_DATA_HOME:-$HOME/.local/share}"
CONFIG="${XDG_CONFIG_HOME:-$HOME/.config}"
DESTINO="$BASE/cirqueirax-letra-painel"
BINARIO="$HOME/.local/bin/cirqueirax-letra"
SERVICO="cirqueirax-letra-painel"
APPLET="letra-painel@cirqueirax"
TOTAL_PASSOS=5

if [ -t 1 ]; then
  VERDE=$'\033[32m'; AMARELO=$'\033[33m'; VERMELHO=$'\033[31m'; CINZA=$'\033[90m'; NEGRITO=$'\033[1m'; FIM=$'\033[0m'
else
  VERDE=""; AMARELO=""; VERMELHO=""; CINZA=""; NEGRITO=""; FIM=""
fi

passo() { printf '\n%s[%s/%s]%s %s%s%s\n' "$VERDE" "$1" "$TOTAL_PASSOS" "$FIM" "$NEGRITO" "$2" "$FIM"; }
certo() { printf '      %s✓%s %s\n' "$VERDE" "$FIM" "$*"; }
atencao() { printf '      %s!%s %s\n' "$AMARELO" "$FIM" "$*"; }
nota() { printf '      %s%s%s\n' "$CINZA" "$*" "$FIM"; }
falhar() { printf '\n%s✗ %s%s\n' "$VERMELHO" "$*" "$FIM" >&2; exit 1; }

executar() {
  local mensagem="$1" quadros='⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏' indice=0 processo
  shift
  "$@" >"$TEMPORARIO/passo.log" 2>&1 &
  processo=$!
  while [ -t 1 ] && kill -0 "$processo" 2>/dev/null; do
    printf '\r      %s%s%s %s' "$AMARELO" "${quadros:indice++%10:1}" "$FIM" "$mensagem"
    sleep 0.1
  done
  if wait "$processo"; then
    [ ! -t 1 ] || printf '\r\033[K'
    certo "$mensagem"
    return 0
  fi
  [ ! -t 1 ] || printf '\r\033[K'
  tail -n 15 "$TEMPORARIO/passo.log" >&2
  return 1
}

[ "$(id -u)" -ne 0 ] || falhar "Rode com o seu usuário, sem sudo."
command -v python3 >/dev/null || falhar "Instale o python3."

TEMPORARIO="$(mktemp -d)"
trap 'rm -rf "$TEMPORARIO"' EXIT

ORIGEM=""
if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "$(dirname "${BASH_SOURCE[0]}")/../letra_painel.py" ]; then
  ORIGEM="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
  VERSAO="$(cat "$ORIGEM/VERSAO")"
fi

ANTERIOR="$(cat "$DESTINO/app/VERSAO" 2>/dev/null || true)"

printf '\n%s  ♪ CirqueiraX · Letra na barra%s  %s%s%s\n' "$NEGRITO$VERDE" "$FIM" "$CINZA" "$VERSAO" "$FIM"
if [ -n "$ANTERIOR" ]; then
  printf '  %sAtualizando %s → %s%s\n' "$CINZA" "$ANTERIOR" "$VERSAO" "$FIM"
fi

passo 1 "Programa"
if [ -z "$ORIGEM" ]; then
  command -v curl >/dev/null || falhar "Instale o curl."
  executar "Baixando de $URL" curl -fsSL "$URL/build/letra-painel/cirqueirax-letra-painel-$VERSAO.tar.gz" -o "$TEMPORARIO/pacote.tar.gz" || falhar "Não consegui baixar o pacote."
  mkdir "$TEMPORARIO/app"
  tar -xzf "$TEMPORARIO/pacote.tar.gz" -C "$TEMPORARIO/app"
  ORIGEM="$TEMPORARIO/app"
fi
mkdir -p "$DESTINO" "$HOME/.local/bin"
if [ "$ORIGEM" != "$DESTINO/app" ]; then
  rm -rf "$DESTINO/app"
  cp -R "$ORIGEM" "$DESTINO/app"
fi
certo "Arquivos em $DESTINO"

passo 2 "Python"
PYTHON="$(command -v python3)"
if ! "$PYTHON" -c 'import jeepney' 2>/dev/null; then
  executar "Criando o ambiente (pode levar um minuto)" python3 -m venv "$DESTINO/venv" || falhar "Instale python3-venv (sudo apt install python3-venv) e rode de novo."
  executar "Instalando a dependência" "$DESTINO/venv/bin/pip" install --quiet -r "$DESTINO/app/requirements.txt" || falhar "Não consegui instalar a dependência jeepney."
  PYTHON="$DESTINO/venv/bin/python"
else
  certo "Tudo que precisa já está instalado"
fi
printf '#!/bin/sh\nexec "%s" -B "%s/app/letra_painel.py" "$@"\n' "$PYTHON" "$DESTINO" > "$BINARIO"
chmod +x "$BINARIO"

passo 3 "Sua conta"
SITUACAO=2
if [ -f "$CONFIG/cirqueirax/letra-painel.env" ]; then
  SITUACAO=0
  "$BINARIO" test >"$TEMPORARIO/teste.log" 2>&1 || SITUACAO=$?
  if [ "$SITUACAO" -eq 2 ]; then
    atencao "O token salvo foi recusado. Vamos trocar."
  else
    certo "$(cat "$TEMPORARIO/teste.log")"
  fi
fi
if [ "$SITUACAO" -eq 2 ]; then
  nota "Gere um token em: $URL/musica/gerenciar#letra-painel"
  if { : </dev/tty; } 2>/dev/null && "$BINARIO" config --url "$URL" </dev/tty; then
    certo "Token confirmado"
  else
    atencao "Sem token válido. Rode depois: $BINARIO config --url $URL"
  fi
fi

passo 4 "Serviço"
if systemctl --user show-environment >/dev/null 2>&1; then
  mkdir -p "$CONFIG/systemd/user"
  cp "$DESTINO/app/servico/$SERVICO.service" "$CONFIG/systemd/user/$SERVICO.service"
  systemctl --user daemon-reload
  systemctl --user enable --quiet "$SERVICO"
  systemctl --user restart "$SERVICO"
  certo "Ativo, e inicia junto com a sessão"
else
  mkdir -p "$CONFIG/autostart"
  printf '[Desktop Entry]\nType=Application\nName=CirqueiraX Letra na barra\nExec=%s start\nX-GNOME-Autostart-enabled=true\n' "$BINARIO" > "$CONFIG/autostart/$SERVICO.desktop"
  pkill -u "$(id -u)" -f "letra_painel.py start" 2>/dev/null && sleep 1 || true
  nohup "$BINARIO" start >/dev/null 2>&1 &
  certo "Iniciado e colocado na inicialização automática"
fi

AMBIENTE="$(printf '%s %s' "${XDG_CURRENT_DESKTOP:-}" "${DESKTOP_SESSION:-}" | tr '[:upper:]' '[:lower:]')"
[ -z "${SWAYSOCK:-}" ] || AMBIENTE="$AMBIENTE sway"
[ -z "${HYPRLAND_INSTANCE_SIGNATURE:-}" ] || AMBIENTE="$AMBIENTE hyprland"

passo 5 "Barra de tarefas"
case "$AMBIENTE" in
  *cinnamon*)
    mkdir -p "$BASE/cinnamon/applets"
    rm -rf "${BASE:?}/cinnamon/applets/$APPLET"
    cp -R "$DESTINO/app/adaptadores/cinnamon/$APPLET" "$BASE/cinnamon/applets/$APPLET"
    certo "Applet instalado"
    if gsettings get org.cinnamon enabled-applets 2>/dev/null | grep -q "$APPLET"; then
      nota "Já está no painel. Para mover: cirqueirax-letra posicao esquerda|centro|direita"
    elif "$BINARIO" posicao "$POSICAO" >/dev/null 2>&1; then
      certo "Colocado à $POSICAO do painel"
    else
      atencao "Adicione pelo painel: botão direito > Applets > Letra na barra > +"
    fi
    if command -v dbus-send >/dev/null && dbus-send --session --print-reply --dest=org.Cinnamon.LookingGlass /org/Cinnamon/LookingGlass org.Cinnamon.LookingGlass.ReloadExtension "string:$APPLET" string:APPLET >/dev/null 2>&1; then
      certo "Applet recarregado"
    else
      atencao "Reinicie o Cinnamon com Ctrl+Alt+Esc"
    fi
    ;;
  *xfce*)
    cat "$DESTINO/app/adaptadores/xfce/genmon.txt"
    ;;
  *sway*|*hyprland*)
    nota "Adicione este módulo ao Waybar e \"custom/letra\" à lista de módulos:"
    cat "$DESTINO/app/adaptadores/waybar/modulo.jsonc"
    ;;
  *)
    atencao "Ainda não há item pronto para este ambiente (GNOME e KDE ficam para depois)."
    nota "Para o Polybar:"
    cat "$DESTINO/app/adaptadores/polybar/modulo.ini"
    ;;
esac

sleep 2
printf '\n%s─────────────────────────────────────────%s\n' "$CINZA" "$FIM"
"$BINARIO" status | sed 's/^/  /' || true
printf '%s─────────────────────────────────────────%s\n' "$CINZA" "$FIM"
nota "Na barra: clique abre o menu, Ctrl + clique pausa (muda nas opções), roda ajusta a sincronia, Ctrl + roda o volume."
command -v pactl >/dev/null || atencao "Para o controle de volume, instale: sudo apt install pulseaudio-utils"
nota "Para remover: bash $DESTINO/app/servico/desinstalar.sh"
