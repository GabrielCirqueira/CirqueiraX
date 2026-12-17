#!/usr/bin/env bash
# Remove o StashX. O histórico é mantido, a menos que use: ./uninstall.sh --apagar-historico
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$HOME/.local/share/clipv-app"
BIN_DIR="$HOME/.local/bin"

"$BIN_DIR/clipv" quit 2>/dev/null || true
if [[ "${XDG_CURRENT_DESKTOP:-}" == *Cinnamon* ]]; then
    /usr/bin/python3 "$HERE/desktop_setup.py" uninstall
fi

rm -f "$BIN_DIR/clipv" "$BIN_DIR/clipv-toggle" \
      "${XDG_CONFIG_HOME:-$HOME/.config}/autostart/clipv.desktop" \
      "$HOME/.local/share/applications/clipv.desktop"
rm -rf "$HOME/.local/share/cinnamon/applets/clipv@cirqueirax" "$APP_DIR"
rm -f "$HOME/.local/share/icons/hicolor/scalable/apps/clipv.svg" "$HOME/.local/share/icons/hicolor/scalable/apps/clipv-symbolic.svg"

if [[ "${1:-}" == "--apagar-historico" ]]; then
    rm -rf "${XDG_DATA_HOME:-$HOME/.local/share}/clipv" "${XDG_CONFIG_HOME:-$HOME/.config}/clipv"
    echo "StashX removido, junto com o histórico."
else
    echo "StashX removido. Histórico mantido em ~/.local/share/clipv"
fi
