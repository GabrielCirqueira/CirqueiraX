#!/usr/bin/env bash
set -euo pipefail

BASE="${XDG_DATA_HOME:-$HOME/.local/share}"
CONFIG="${XDG_CONFIG_HOME:-$HOME/.config}"
CACHE="${XDG_CACHE_HOME:-$HOME/.cache}"
SERVICO="cirqueirax-letra-painel"
APPLET="letra-painel@cirqueirax"

if systemctl --user show-environment >/dev/null 2>&1; then
  systemctl --user disable --now --quiet "$SERVICO" 2>/dev/null || true
fi
"$HOME/.local/bin/cirqueirax-letra" posicao remover >/dev/null 2>&1 || true
rm -f "$CONFIG/systemd/user/$SERVICO.service" "$CONFIG/autostart/$SERVICO.desktop" "$HOME/.local/bin/cirqueirax-letra" "$CONFIG/cirqueirax/letra-painel.posicionado"
pkill -u "$(id -u)" -f "letra_painel.py start" 2>/dev/null || true
rm -rf "${BASE:?}/cinnamon/applets/$APPLET" "${BASE:?}/cirqueirax-letra-painel" "${CACHE:?}/cirqueirax-letra-painel"

if [ "${1:-}" = "--tudo" ]; then
  rm -f "$CONFIG/cirqueirax/letra-painel.env" "$CONFIG/cirqueirax/letra-painel.json"
  echo "Removido, inclusive o token."
  exit 0
fi

echo "Removido. O token continua em $CONFIG/cirqueirax/ (use --tudo para apagar também)."
echo "Revogue o aparelho no site se não for usar de novo."
