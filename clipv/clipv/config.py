"""Caminhos e preferências do usuário."""

import json
import os
from pathlib import Path


def _xdg(var, default):
    return Path(os.environ.get(var) or Path.home() / default)


DATA_DIR = _xdg("XDG_DATA_HOME", ".local/share") / "clipv"
CONFIG_DIR = _xdg("XDG_CONFIG_HOME", ".config") / "clipv"
CONFIG_FILE = CONFIG_DIR / "config.json"

DEFAULTS = {
    "max_items": 50,
    "show_images": True,
    "save_images": True,
    "theme": "cirqueirax",
    "accent": "cirqueirax",
    "width": 380,
    "height": 520,
    "auto_paste": True,
    "ignore_passwords": True,
    "tray_icon": False,
    "paused": False,
    "ui_version": 3,
}


class Config:
    def __init__(self):
        self._data = dict(DEFAULTS)
        self._listeners = []
        try:
            stored = json.loads(CONFIG_FILE.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            stored = {}
        for key, value in stored.items():
            if key in DEFAULTS and type(value) is type(DEFAULTS[key]):
                self._data[key] = value
        if stored and stored.get("ui_version", 0) < 3:
            # Visual novo: quem nunca mexeu em tema/cor (valores antigos) ganha o cirqueiraX.
            if self._data["theme"] in ("escuro", "cirqueirax"):
                self._data["theme"] = "cirqueirax"
            if self._data["accent"] in ("azul", "cirqueirax"):
                self._data["accent"] = "cirqueirax"
            self._data["ui_version"] = 3
            self.save()

    def __getitem__(self, key):
        return self._data[key]

    def __setitem__(self, key, value):
        if self._data[key] == value:
            return
        self._data[key] = value
        self.save()
        for callback in self._listeners:
            callback(key)

    def connect(self, callback):
        self._listeners.append(callback)

    def save(self):
        CONFIG_DIR.mkdir(parents=True, exist_ok=True)
        tmp = CONFIG_FILE.with_suffix(".tmp")
        tmp.write_text(json.dumps(self._data, indent=2), encoding="utf-8")
        tmp.replace(CONFIG_FILE)
