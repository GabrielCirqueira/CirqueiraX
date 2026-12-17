#!/usr/bin/env bash
# Instala o ClipV para o usuário atual (Linux Mint / Ubuntu / Debian).
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$HOME/.local/share/clipv-app"
BIN_DIR="$HOME/.local/bin"
APPLET_DIR="$HOME/.local/share/cinnamon/applets/clipv@cirqueirax"
AUTOSTART="${XDG_CONFIG_HOME:-$HOME/.config}/autostart/clipv.desktop"
MENU="$HOME/.local/share/applications/clipv.desktop"

if [[ $EUID -eq 0 ]]; then
    echo "Não rode com sudo. Rode como seu usuário: ./install.sh" >&2
    exit 1
fi

echo "==> Verificando dependências"
PACKAGES=(python3 python3-gi python3-gi-cairo python3-cairo gir1.2-gtk-3.0
          gir1.2-xapp-1.0 xdotool x11-utils libglib2.0-bin
          libnotify-bin librsvg2-common)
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
    echo "  AVISO: sessão Wayland detectada. O ClipV foi feito para X11."
fi

echo "==> Copiando o programa"
"$BIN_DIR/clipv" quit 2>/dev/null || true
mkdir -p "$APP_DIR" "$BIN_DIR" "$(dirname "$AUTOSTART")" "$(dirname "$MENU")"
rm -rf "$APP_DIR/clipv"
cp -r "$SRC/clipv" "$APP_DIR/"
find "$APP_DIR" -name __pycache__ -prune -exec rm -rf {} +
[[ -x "$BIN_DIR/clipv-shot" ]] && rm -f "$BIN_DIR/clipv-shot"  # comando antigo
cp "$SRC/desktop_setup.py" "$SRC/uninstall.sh" "$APP_DIR/"

# Ícone do app (aparece no menu, nas janelas e no applet da barra)
ICON_DIR="$HOME/.local/share/icons/hicolor/scalable/apps"
mkdir -p "$ICON_DIR"
cp "$SRC/clipv/icons/clipv-logo.svg" "$ICON_DIR/clipv.svg"
cp "$SRC/clipv/icons/clipv-symbolic.svg" "$ICON_DIR/clipv-symbolic.svg"
gtk-update-icon-cache -q -f -t "$HOME/.local/share/icons/hicolor" 2>/dev/null || true

cat > "$BIN_DIR/clipv" <<EOF
#!/bin/sh
PYTHONPATH="$APP_DIR" exec /usr/bin/python3 -m clipv "\$@"
EOF

# Usado pelo atalho: o gdbus responde na hora; se o serviço caiu, reinicia.
cat > "$BIN_DIR/clipv-toggle" <<EOF
#!/bin/sh
gdbus call --session --dest org.cirqueirax.ClipV --object-path /org/cirqueirax/ClipV \\
    --method org.gtk.Actions.Activate toggle '[]' '{}' >/dev/null 2>&1 \\
    || exec "$BIN_DIR/clipv" toggle
EOF
chmod +x "$BIN_DIR/clipv" "$BIN_DIR/clipv-toggle"

echo "==> Iniciar junto com o sistema"
cat > "$AUTOSTART" <<EOF
[Desktop Entry]
Type=Application
Name=ClipV
Comment=Histórico da área de transferência
Exec="$BIN_DIR/clipv"
Icon=clipv
Terminal=false
X-GNOME-Autostart-enabled=true
EOF

cat > "$MENU" <<EOF
[Desktop Entry]
Type=Application
Name=ClipV - Área de transferência
Comment=Histórico de tudo que você copiou (Super+V)
Exec="$BIN_DIR/clipv" show
Icon=clipv
Categories=Utility;
Terminal=false
EOF

echo "==> Integração com a área de trabalho"
DESKTOP="${XDG_CURRENT_DESKTOP:-}"
if [[ "$DESKTOP" == *Cinnamon* ]]; then
    mkdir -p "$APPLET_DIR"
    cp "$SRC/applet/clipv@cirqueirax/"* "$APPLET_DIR/"
else
    echo "  Ambiente '$DESKTOP' (não é Cinnamon): ativando ícone na bandeja."
    echo "  Crie atalhos no seu sistema: Super+V -> $BIN_DIR/clipv-toggle"
    CONFIG="${XDG_CONFIG_HOME:-$HOME/.config}/clipv/config.json"
    if [[ ! -f "$CONFIG" ]]; then
        mkdir -p "$(dirname "$CONFIG")"
        echo '{"tray_icon": true}' > "$CONFIG"
    fi
fi

echo "==> Iniciando o serviço"
setsid -f "$BIN_DIR/clipv" >/dev/null 2>&1

if [[ "$DESKTOP" == *Cinnamon* ]]; then
    /usr/bin/python3 "$SRC/desktop_setup.py" install "$BIN_DIR/clipv-toggle"
fi

echo
echo "Pronto! Copie algo e aperte Super+V para abrir o histórico."
echo "Para capturar a tela, instale também o CirqueiraX Shot (pasta CirqueiraShot)."
