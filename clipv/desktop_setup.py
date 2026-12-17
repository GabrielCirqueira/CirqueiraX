#!/usr/bin/env python3
"""Coloca (ou tira) o applet na barra e o atalho Super+V no Cinnamon.

uso: desktop_setup.py install COMANDO_SUPER_V | uninstall
"""

import sys

from gi.repository import Gio

UUID = "clipv@cirqueirax"
NAME = "StashX - Área de transferência"
PREVIOUS_NAME = "ClipV - Área de transferência"
BINDING = "<Super>v"
KEYS = "org.cinnamon.desktop.keybindings"
KEY_PATH = "/org/cinnamon/desktop/keybindings/custom-keybindings/{}/"


def custom_binding(slot):
    return Gio.Settings.new_with_path(f"{KEYS}.custom-keybinding", KEY_PATH.format(slot))


def refresh_list(settings, slots):
    # O Cinnamon só relê os atalhos quando a lista muda: alterna o "__dummy__".
    had_dummy = "__dummy__" in settings.get_strv("custom-list")
    slots = [s for s in slots if s != "__dummy__"]
    if not had_dummy:
        slots.append("__dummy__")
    settings.set_strv("custom-list", slots)


def find_slot(slots, names=(NAME, PREVIOUS_NAME)):
    for slot in slots:
        if slot != "__dummy__" and custom_binding(slot).get_string("name") in names:
            return slot
    return None


def load_backup():
    try:
        return json.loads(BACKUP.read_text())
    except (OSError, ValueError):
        return {}


def save_backup(data):
    BACKUP.parent.mkdir(parents=True, exist_ok=True)
    BACKUP.write_text(json.dumps(data, indent=2))


def set_shortcut(command):
    settings = Gio.Settings.new(KEYS)
    slots = settings.get_strv("custom-list")
    slot = find_slot(slots)
    if slot is None:
        for other in slots:
            if other != "__dummy__" and BINDING in custom_binding(other).get_strv("binding"):
                name = custom_binding(other).get_string("name")
                print(f"  AVISO: Super+V já é usado por '{name}'. Atalho não criado.")
                return
        number = 0
        while f"custom{number}" in slots:
            number += 1
        slot = f"custom{number}"
        slots.append(slot)
    binding = custom_binding(slot)
    binding.set_string("name", NAME)
    binding.set_string("command", command)
    binding.set_strv("binding", [BINDING])
    refresh_list(settings, slots)
    print("  Atalho Super+V configurado.")


def remove_shortcut():
    settings = Gio.Settings.new(KEYS)
    slots = settings.get_strv("custom-list")
    slot = find_slot(slots)
    if slot:
        binding = custom_binding(slot)
        for key in ("name", "command", "binding"):
            binding.reset(key)
        slots.remove(slot)
        refresh_list(settings, slots)


def add_applet():
    shell = Gio.Settings.new("org.cinnamon")
    applets = shell.get_strv("enabled-applets")
    if any(entry.split(":")[3] == UUID for entry in applets):
        print("  Applet já está na barra.")
        return
    panels = shell.get_strv("panels-enabled")
    panel = "panel" + (panels[0].split(":")[0] if panels else "1")
    right = [int(p[2]) for p in (e.split(":") for e in applets)
             if p[0] == panel and p[1] == "right"]
    # Fica no começo da área direita, empurrando os demais se preciso.
    order = min(right, default=1) - 1
    if order < 0:
        order = 0
        shifted = []
        for entry in applets:
            parts = entry.split(":")
            if parts[0] == panel and parts[1] == "right":
                parts[2] = str(int(parts[2]) + 1)
            shifted.append(":".join(parts))
        applets = shifted
    instance = shell.get_int("next-applet-id")
    shell.set_int("next-applet-id", instance + 1)
    shell.set_strv("enabled-applets", applets + [f"{panel}:right:{order}:{UUID}:{instance}"])
    print("  Ícone adicionado à barra de tarefas.")


def remove_applet():
    shell = Gio.Settings.new("org.cinnamon")
    applets = shell.get_strv("enabled-applets")
    shell.set_strv("enabled-applets",
                   [e for e in applets if e.split(":")[3] != UUID])


def main():
    if len(sys.argv) == 3 and sys.argv[1] == "install":
        add_applet()
        set_shortcut(sys.argv[2])
    elif len(sys.argv) == 2 and sys.argv[1] == "uninstall":
        remove_shortcut()
        remove_applet()
    else:
        sys.exit(__doc__)
    Gio.Settings.sync()


if __name__ == "__main__":
    main()
