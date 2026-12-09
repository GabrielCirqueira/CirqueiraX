#!/usr/bin/env bash
# Instala o CirqueiraX Shot (captura de tela com anotações) para o usuário atual.
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$HOME/.local/share/cirqueirashot-app"
BIN_DIR="$HOME/.local/bin"
MENU="$HOME/.local/share/applications/cirqueirashot.desktop"

if [[ $EUID -eq 0 ]]; then
    echo "Não rode com sudo. Rode como seu usuário: ./install.sh" >&2
    exit 1
fi

echo "==> Verificando dependências"
PACKAGES=(python3 python3-gi python3-gi-cairo python3-cairo gir1.2-gtk-3.0
          gir1.2-wnck-3.0 xclip libglib2.0-bin libnotify-bin librsvg2-common)
MISSING=()
for package in "${PACKAGES[@]}"; do
    dpkg-query -W -f='${Status}' "$package" 2>/dev/null | grep -q "ok installed" \
        || MISSING+=("$package")
done
if ((${#MISSING[@]})); then
    echo "  Instalando: ${MISSING[*]} (vai pedir sua senha)"
    sudo apt-get update
    sudo apt-get install -y "${MISSING[@]}"
else
    echo "  Tudo certo."
fi
if [[ "${XDG_SESSION_TYPE:-x11}" == "wayland" ]]; then
    echo "  AVISO: sessão Wayland detectada. O CirqueiraX Shot foi feito para X11."
fi

echo "==> Copiando o programa"
mkdir -p "$APP_DIR" "$BIN_DIR" "$(dirname "$MENU")"
rm -rf "$APP_DIR/cirqueirashot"
cp -r "$SRC/cirqueirashot" "$APP_DIR/"
find "$APP_DIR" -name __pycache__ -prune -exec rm -rf {} +
cp "$SRC/desktop_setup.py" "$SRC/uninstall.sh" "$APP_DIR/"

ICON_DIR="$HOME/.local/share/icons/hicolor/scalable/apps"
mkdir -p "$ICON_DIR"
cp "$SRC/cirqueirashot/icons/cshot-logo.svg" "$ICON_DIR/cirqueirashot.svg"
gtk-update-icon-cache -q -f -t "$HOME/.local/share/icons/hicolor" 2>/dev/null || true

# Se der algum erro ao abrir, cai para o gnome-screenshot para o atalho nunca ficar mudo.
cat > "$BIN_DIR/cirqueirashot" <<EOT
#!/bin/sh
PYTHONPATH="$APP_DIR" /usr/bin/python3 -m cirqueirashot "\$@" \\
    || exec gnome-screenshot -a -c
EOT
chmod +x "$BIN_DIR/cirqueirashot"
rm -f "$BIN_DIR/clipv-shot"   # comando antigo, de quando a captura era parte do ClipV

cat > "$MENU" <<EOT
[Desktop Entry]
Type=Application
Name=CirqueiraX Shot
Comment=Captura de tela com anotações (Print)
Exec="$BIN_DIR/cirqueirashot"
Icon=cirqueirashot
Categories=Utility;Graphics;
Terminal=false
EOT

echo "==> Atalhos"
if [[ "${XDG_CURRENT_DESKTOP:-}" == *Cinnamon* ]]; then
    /usr/bin/python3 "$SRC/desktop_setup.py" install "$BIN_DIR/cirqueirashot"
else
    echo "  Ambiente '${XDG_CURRENT_DESKTOP:-?}' (não é Cinnamon): crie você mesmo um atalho"
    echo "  Print -> $BIN_DIR/cirqueirashot"
fi

echo
echo "Pronto! Aperte Print para capturar a tela."
