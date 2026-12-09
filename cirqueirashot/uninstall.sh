#!/usr/bin/env bash
# Remove o CirqueiraX Shot e devolve as teclas de Print como estavam antes.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BIN_DIR="$HOME/.local/bin"

if [[ "${XDG_CURRENT_DESKTOP:-}" == *Cinnamon* ]]; then
    /usr/bin/python3 "$HERE/desktop_setup.py" uninstall
fi
rm -f "$BIN_DIR/cirqueirashot" "$HOME/.local/share/applications/cirqueirashot.desktop" \
      "$HOME/.local/share/icons/hicolor/scalable/apps/cirqueirashot.svg"
rm -rf "$HOME/.local/share/cirqueirashot-app"
echo "CirqueiraX Shot removido. As imagens salvas em Imagens/Capturas foram mantidas."
