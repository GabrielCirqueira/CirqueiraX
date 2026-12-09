"""Preferências do CirqueiraX Shot (~/.config/cirqueirashot/config.json)."""

import json
import os
from pathlib import Path


def _xdg(var, default):
    return Path(os.environ.get(var) or Path.home() / default)


CONFIG_DIR = _xdg("XDG_CONFIG_HOME", ".config") / "cirqueirashot"
CONFIG_FILE = CONFIG_DIR / "config.json"
OLD_FILE = _xdg("XDG_CONFIG_HOME", ".config") / "clipv" / "config.json"

DEFAULTS = {
    "shot_autosave": True,   # salva também em Imagens/Capturas
    "shot_dir": "",          # pasta das capturas ("" = Imagens/Capturas)
    "shot_color": 0,         # última cor usada (0-5)
    "shot_size": 1,          # última espessura usada (0-2)
    "accent": "cirqueirax",
}


class Config:
    def __init__(self):
        self._data = dict(DEFAULTS)
        first_run = not CONFIG_FILE.exists()
        source = CONFIG_FILE if not first_run else OLD_FILE  # herda do ClipV, se existir
        try:
            stored = json.loads(source.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            stored = {}
        for key, value in stored.items():
            if key in DEFAULTS and key != "accent" and type(value) is type(DEFAULTS[key]):
                self._data[key] = value
        if first_run and stored:
            self.save()

    def __getitem__(self, key):
        return self._data[key]

    def __setitem__(self, key, value):
        if self._data[key] != value:
            self._data[key] = value
            self.save()

    def save(self):
        CONFIG_DIR.mkdir(parents=True, exist_ok=True)
        tmp = CONFIG_FILE.with_suffix(".tmp")
        tmp.write_text(json.dumps(self._data, indent=2), encoding="utf-8")
        tmp.replace(CONFIG_FILE)
