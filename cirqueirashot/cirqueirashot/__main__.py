"""CirqueiraX Shot: captura de tela com a tela congelada e editor de anotações."""

import signal
import sys
from pathlib import Path

import gi
gi.require_version("Gtk", "3.0")
gi.require_version("Gdk", "3.0")
from gi.repository import Gdk, GLib, Gtk  # noqa: E402

from . import APP_ID, __version__  # noqa: E402


class ShotApp(Gtk.Application):
    def __init__(self):
        super().__init__(application_id=APP_ID)
        self.shot = None
        self.delivering = False

    def do_startup(self):
        Gtk.Application.do_startup(self)
        from .config import Config
        from .themes import Styler

        Gtk.IconTheme.get_default().append_search_path(str(Path(__file__).parent / "icons"))
        self.config = Config()
        Styler(self.config)

    def do_activate(self):
        if self.shot is not None:
            return
        from .shot import Shot
        try:
            self.shot = Shot(self)
            self.hold()
        except Exception as error:
            self.shot = None
            print(f"cirqueirashot: falha na captura de tela: {error!r}", flush=True)
            sys.exit(1)

    def shot_closed(self):
        self.shot = None
        GLib.timeout_add(200, self._finish_if_idle)

    def shot_done(self, png, ask_path=False):
        from .shot import deliver
        self.delivering = True
        deliver(self, png, ask_path)
        self.delivering = False
        self._finish_if_idle()

    def _finish_if_idle(self):
        if not self.delivering and self.shot is None:
            self.quit()
        return False


def main():
    if len(sys.argv) > 1:
        print(f"CirqueiraX Shot {__version__}\nuso: cirqueirashot   (abre a captura de tela)")
        return 0 if sys.argv[1] in ("-h", "--help") else 2
    GLib.set_prgname("cirqueirashot")
    Gdk.set_program_class("Cirqueirashot")
    signal.signal(signal.SIGINT, signal.SIG_DFL)
    return ShotApp().run([])


if __name__ == "__main__":
    sys.exit(main())
