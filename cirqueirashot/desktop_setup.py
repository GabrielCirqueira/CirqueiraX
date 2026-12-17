#!/usr/bin/env python3
"""Faz Print, Shift+Print e Shift+Super+S abrirem o SnapX (Cinnamon).

uso: desktop_setup.py install COMANDO | uninstall
O que existia antes nessas teclas é guardado em ~/.config/cirqueirashot/shot-backup.json.
"""

import json
import os
import sys
from pathlib import Path

from gi.repository import Gio

KEYS = "org.cinnamon.desktop.keybindings"
KEY_PATH = "/org/cinnamon/desktop/keybindings/custom-keybindings/{}/"
MEDIA = "org.cinnamon.desktop.keybindings.media-keys"
NAME = "SnapX - Captura de tela"
PREVIOUS_NAME = "CirqueiraX Shot - Captura de tela"
OLD_NAME = "ClipV - Captura de tela"  # nome usado quando a captura fazia parte do ClipV, nome antigo do StashX
SHOT_BINDINGS = ["Print", "<Shift>Print", "<Shift><Super>s"]
CONFIG = Path(os.environ.get("XDG_CONFIG_HOME") or Path.home() / ".config")
BACKUP = CONFIG / "cirqueirashot" / "shot-backup.json"
OLD_BACKUP = CONFIG / "clipv" / "shot-backup.json"


def custom_binding(slot):
    return Gio.Settings.new_with_path(f"{KEYS}.custom-keybinding", KEY_PATH.format(slot))


def refresh_list(settings, slots):
    # O Cinnamon só relê os atalhos quando a lista muda: alterna o "__dummy__".
    had_dummy = "__dummy__" in settings.get_strv("custom-list")
    slots = [s for s in slots if s != "__dummy__"]
    if not had_dummy:
        slots.append("__dummy__")
    settings.set_strv("custom-list", slots)


def find_slot(slots, *names):
    names = names or (NAME,)
    for slot in slots:
        if slot != "__dummy__" and custom_binding(slot).get_string("name") in names:
            return slot
    return None


def load_backup():
    path = BACKUP if BACKUP.exists() else OLD_BACKUP  # herda o backup feito pelo StashX
    try:
        return json.loads(path.read_text())
    except (OSError, ValueError):
        return {}


def save_backup(data):
    BACKUP.parent.mkdir(parents=True, exist_ok=True)
    BACKUP.write_text(json.dumps(data, indent=2))


def set_screenshot_shortcuts(command):
    """Print / Shift+Print / Shift+Super+S passam a abrir o SnapX.

    O que existia antes é guardado em shot-backup.json para a desinstalação.
    """
    backup = load_backup()
    taken = {b.lower() for b in SHOT_BINDINGS}

    # 1) atalhos nativos do Cinnamon que usam essas teclas (ex.: Print = captura)
    media = Gio.Settings.new(MEDIA)
    for key in media.list_keys():
        value = media.get_value(key)
        if value.get_type_string() != "as":
            continue
        current = list(value.unpack())
        kept = [b for b in current if b.lower() not in taken]
        if kept != current:
            backup.setdefault("media", {}).setdefault(key, current)
            media.set_strv(key, kept)

    # 2) atalhos personalizados que já usam essas teclas: troca só o comando
    settings = Gio.Settings.new(KEYS)
    slots = settings.get_strv("custom-list")
    mine = find_slot(slots, NAME, PREVIOUS_NAME, OLD_NAME)
    changed = False
    owners = [s for s in slots if s not in ("__dummy__", mine)
              and taken & {b.lower() for b in custom_binding(s).get_strv("binding")}]
    for slot in owners:
        binding = custom_binding(slot)
        old = binding.get_string("command")
        if old != command:
            backup.setdefault("commands", {}).setdefault(slot, old)
            binding.set_string("command", command)
            changed = True
    if changed:
        # O Cinnamon guarda o comando na memória ao registrar o atalho: sem
        # alterar a lista, ele continuaria chamando o comando antigo.
        refresh_list(settings, slots)
    if not owners:
        if mine is None:
            number = 0
            while f"custom{number}" in slots:
                number += 1
            mine = f"custom{number}"
            slots.append(mine)
            backup["created"] = mine
        binding = custom_binding(mine)
        binding.set_string("name", NAME)
        binding.set_string("command", command)
        binding.set_strv("binding", SHOT_BINDINGS)
        refresh_list(settings, slots)
    save_backup(backup)
    print("  Print e Shift+Super+S abrem o SnapX.")


def restore_screenshot_shortcuts():
    backup = load_backup()
    settings = Gio.Settings.new(KEYS)
    slots = settings.get_strv("custom-list")
    restored = False
    for slot, command in backup.get("commands", {}).items():
        if slot in slots:
            custom_binding(slot).set_string("command", command)
            restored = True
    media = Gio.Settings.new(MEDIA)
    for key, value in backup.get("media", {}).items():
        media.set_strv(key, value)
    created = backup.get("created") or find_slot(slots, NAME, PREVIOUS_NAME, OLD_NAME)
    if created and created in slots:
        binding = custom_binding(created)
        for key in ("name", "command", "binding"):
            binding.reset(key)
        slots.remove(created)
        restored = True
    if restored:
        refresh_list(settings, slots)
    BACKUP.unlink(missing_ok=True)
    OLD_BACKUP.unlink(missing_ok=True)


def main():
    if len(sys.argv) == 3 and sys.argv[1] == "install":
        set_screenshot_shortcuts(sys.argv[2])
        OLD_BACKUP.unlink(missing_ok=True)  # já migrado para a pasta do SnapX
    elif len(sys.argv) == 2 and sys.argv[1] == "uninstall":
        restore_screenshot_shortcuts()
    else:
        print(__doc__)
        sys.exit(2)


if __name__ == "__main__":
    main()
