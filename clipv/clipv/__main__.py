"""Ponto de entrada: um único serviço em segundo plano, controlado por comandos."""

import signal
import subprocess
import sys
from pathlib import Path

import gi
gi.require_version("Gtk", "3.0")
gi.require_version("Gdk", "3.0")
from gi.repository import Gdk, Gio, GLib, Gtk  # noqa: E402

from . import APP_ID, __version__  # noqa: E402

SHOT_COMMAND = Path.home() / ".local" / "bin" / "cirqueirashot"
COMMANDS = ("toggle", "show", "settings", "pause", "clear", "quit")
USAGE = f"""ClipV {__version__}
uso: clipv [comando]
  (sem comando)  inicia o serviço em segundo plano
  toggle         abre/fecha a janela      show      abre a janela
  settings       configurações            pause     pausa/retoma a captura
  clear          limpa a lista            quit      encerra o serviço
"""


class ClipVApp(Gtk.Application):
    def __init__(self):
        super().__init__(application_id=APP_ID)
        self.popup = None
        self.settings_window = None
        self.tray = None

    def do_startup(self):
        Gtk.Application.do_startup(self)
        from .clipboard import Watcher
        from .config import Config
        from .popup import Popup
        from .store import Store
        from .themes import Styler

        Gtk.IconTheme.get_default().append_search_path(
            str(Path(__file__).parent / "icons"))
        self.config = Config()
        self.store = Store()
        self.styler = Styler(self.config)
        self.watcher = Watcher(self.store, self.config, self._on_new_item)
        self.popup = Popup(self)
        self.config.connect(self._on_config)

        handlers = {
            "toggle": self.popup.toggle,
            "show": self.popup.open,
            "settings": self.open_settings,
            "pause": self.toggle_pause,
            "clear": self.clear_list,
            "quit": self.quit,
        }
        for name, handler in handlers.items():
            action = Gio.SimpleAction.new(name, None)
            action.connect("activate", lambda _a, _p, h=handler: h())
            self.add_action(action)

        for signum in (signal.SIGINT, signal.SIGTERM):
            GLib.unix_signal_add(GLib.PRIORITY_DEFAULT, signum, self.quit)
        self._update_tray()
        self.hold()  # continua rodando mesmo sem janelas abertas

    def do_activate(self):
        pass

    def _on_new_item(self):
        if self.popup.get_visible():
            self.popup.refresh()

    def _on_config(self, key):
        if key in ("theme", "accent"):
            self.styler.apply()
        elif key == "tray_icon":
            self._update_tray()

    def start_shot(self):
        """O ícone de câmera abre o CirqueiraX Shot (programa separado)."""
        if self.popup.get_visible():  # some da frente antes de congelar a tela
            self.popup.hide()
        GLib.timeout_add(220, self._launch_shot)

    def _launch_shot(self):
        try:
            subprocess.Popen([str(SHOT_COMMAND)], start_new_session=True)
        except OSError as error:
            print(f"clipv: não consegui abrir o CirqueiraX Shot: {error!r}", flush=True)
        return False

    def open_settings(self):
        from .settings import Settings
        if self.settings_window is None:
            self.settings_window = Settings(self)
            self.settings_window.connect("destroy", self._settings_closed)
        self.settings_window.present()

    def _settings_closed(self, _window):
        self.settings_window = None

    def toggle_pause(self):
        self.config["paused"] = not self.config["paused"]
        if self.popup.get_visible():
            self.popup.refresh()

    def clear_list(self):
        self.store.clear_list()
        if self.popup.get_visible():
            self.popup.refresh()

    def _update_tray(self):
        """Ícone alternativo para ambientes sem o applet do Cinnamon."""
        if not self.config["tray_icon"]:
            if self.tray:
                self.tray.set_visible(False)
            return
        if self.tray is None:
            try:
                gi.require_version("XApp", "1.0")
                from gi.repository import XApp
            except (ValueError, ImportError):
                return
            self.tray = XApp.StatusIcon()
            self.tray.set_icon_name("edit-paste-symbolic")
            self.tray.set_tooltip_text("ClipV — Área de transferência")
            self.tray.connect("activate", lambda *_: self.popup.toggle())
            menu = Gtk.Menu()
            for label, callback in (("Abrir", self.popup.open),
                                    ("Configurações", self.open_settings),
                                    ("Pausar/retomar", self.toggle_pause),
                                    ("Sair", self.quit)):
                entry = Gtk.MenuItem(label=label)
                entry.connect("activate", lambda _m, c=callback: c())
                menu.append(entry)
            menu.show_all()
            self.tray.set_secondary_menu(menu)
        self.tray.set_visible(True)


def main():
    command = sys.argv[1] if len(sys.argv) > 1 else None
    if command and command not in COMMANDS:
        print(USAGE, end="")
        return 0 if command in ("-h", "--help", "help") else 2

    GLib.set_prgname("clipv")
    Gdk.set_program_class("Clipv")
    app = ClipVApp()
    app.register(None)
    if app.get_is_remote():
        if command:
            app.activate_action(command, None)
            Gio.bus_get_sync(Gio.BusType.SESSION, None).flush_sync(None)
        return 0
    if command == "quit":
        return 0
    if command:
        GLib.idle_add(lambda: app.activate_action(command, None) and False)
    return app.run([])


if __name__ == "__main__":
    sys.exit(main())
