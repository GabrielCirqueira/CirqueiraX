"""Observa a área de transferência, grava no histórico e devolve itens para ela."""

from urllib.parse import unquote, urlparse

import gi
gi.require_version("GdkX11", "3.0")
from gi.repository import Gdk, GdkPixbuf, GdkX11, GLib, Gtk  # noqa: E402,F401

MAX_TEXT = 20 * 1024 * 1024
MAX_HTML = 2 * 1024 * 1024
MAX_IMAGE = 60 * 1024 * 1024
TEXT_TARGETS = ("UTF8_STRING", "text/plain;charset=utf-8", "STRING", "TEXT", "text/plain")
IMAGE_TARGETS = ("image/png", "image/jpeg", "image/bmp", "image/webp", "image/tiff")
PASSWORD_HINT = "x-kde-passwordManagerHint"
GNOME_FILES = "x-special/gnome-copied-files"


def atom(name):
    return Gdk.Atom.intern(name, False)


def decode(data):
    if data.startswith((b"\xff\xfe", b"\xfe\xff")):
        return data.decode("utf-16", "replace")
    return data.decode("utf-8", "replace").rstrip("\0")


def uri_name(uri):
    return unquote(urlparse(uri).path.rstrip("/")).rsplit("/", 1)[-1] or uri


def png_bytes(pixbuf):
    ok, data = pixbuf.save_to_bufferv("png", [], [])
    return bytes(data) if ok else None


def thumbnail(pixbuf, max_w=640, max_h=240):
    w, h = pixbuf.get_width(), pixbuf.get_height()
    scale = min(1.0, max_w / w, max_h / h)
    if scale < 1.0:
        pixbuf = pixbuf.scale_simple(max(1, int(w * scale)), max(1, int(h * scale)),
                                     GdkPixbuf.InterpType.BILINEAR)
    return png_bytes(pixbuf)


class Watcher:
    def __init__(self, store, config, on_change):
        self.store = store
        self.config = config
        self.on_change = on_change
        self.clipboard = Gtk.Clipboard.get(Gdk.SELECTION_CLIPBOARD)
        self._generation = 0
        self._timer = 0
        self._payload = {}

        # Janela invisível usada para "ser dona" da área de transferência.
        self._owner = Gtk.Invisible()
        self._owner.realize()
        self._owner.connect("selection-get", self._on_selection_get)

        self.clipboard.connect("owner-change", self._on_owner_change)
        # Captura o que já estava copiado quando o programa abriu.
        self._on_owner_change()

    # ----- captura ---------------------------------------------------------

    def _on_owner_change(self, *_args):
        self._generation += 1
        if self._timer:
            GLib.source_remove(self._timer)
        # Alguns programas trocam o dono várias vezes seguidas: espera assentar.
        self._timer = GLib.timeout_add(120, self._capture)

    def _capture(self):
        self._timer = 0
        if self.config["paused"]:
            return False
        owner = Gdk.selection_owner_get(Gdk.SELECTION_CLIPBOARD)
        if owner is not None and owner.get_xid() == self._owner.get_window().get_xid():
            return False  # fomos nós que colocamos
        generation = self._generation
        self.clipboard.request_contents(atom("TARGETS"), self._got_targets, generation)
        return False

    def _got_targets(self, _clipboard, selection, generation):
        if generation != self._generation:
            return
        ok, atoms = selection.get_targets()
        if not ok:
            return
        targets = {a.name() for a in atoms}

        wanted = []
        if PASSWORD_HINT in targets and self.config["ignore_passwords"]:
            wanted.append(PASSWORD_HINT)
        for name in (GNOME_FILES, "text/uri-list", "text/html"):
            if name in targets:
                wanted.append(name)
        text_target = next((t for t in TEXT_TARGETS if t in targets), None)
        if text_target:
            wanted.append("text")
        if self.config["save_images"]:
            image_target = next((t for t in IMAGE_TARGETS if t in targets), None)
            if image_target:
                wanted.append(image_target)
        self._fetch(generation, wanted, {})

    def _fetch(self, generation, pending, got):
        """Pede um formato de cada vez, sem travar a interface."""
        if generation != self._generation:
            return
        if not pending:
            self._record(got)
            return
        name, rest = pending[0], pending[1:]

        if name == "text":
            def on_text(_clipboard, text, _data=None):
                got["text"] = text
                self._fetch(generation, rest, got)
            self.clipboard.request_text(on_text)
            return

        def on_contents(_clipboard, selection, _data=None):
            data = selection.get_data() if selection.get_length() > 0 else None
            if data:
                got[name] = bytes(data)
            if name == PASSWORD_HINT and data and bytes(data).startswith(b"secret"):
                return  # senha de gerenciador: não guarda nada
            self._fetch(generation, rest, got)

        self.clipboard.request_contents(atom(name), on_contents, None)

    def _record(self, got):
        try:
            if self._store_content(got):
                self.on_change()
        except Exception as error:  # um item estranho não pode derrubar o serviço
            print(f"clipv: falha ao gravar item: {error!r}", flush=True)

    def _store_content(self, got):
        uris = []
        if GNOME_FILES in got:
            uris = [l for l in decode(got[GNOME_FILES]).splitlines()[1:] if l]
        elif "text/uri-list" in got:
            uris = [l.strip() for l in decode(got["text/uri-list"]).splitlines()
                    if l.strip() and not l.startswith("#")]
            if not all(u.startswith("file://") for u in uris):
                uris = []
        if uris:
            self.store.add_files(uris, [uri_name(u) for u in uris])
            return True

        text = got.get("text")
        image = next((got[t] for t in IMAGE_TARGETS if t in got), None)
        # "Copiar imagem" no navegador às vezes traz junto só o endereço dela.
        only_url = bool(text) and text.strip().startswith(("http", "data:")) \
            and len(text.split()) == 1
        if image and (not text or not text.strip() or only_url):
            return self._store_image(image)

        if text and text.strip() and len(text) <= MAX_TEXT:
            html = got.get("text/html")
            html = decode(html) if html and len(html) <= MAX_HTML else None
            self.store.add_text(text, html)
            return True
        return False

    def _store_image(self, data):
        return bool(self._add_image(data))

    def _add_image(self, data):
        if len(data) > MAX_IMAGE:
            return None
        loader = GdkPixbuf.PixbufLoader()
        loader.write(data)
        loader.close()
        pixbuf = loader.get_pixbuf()
        if pixbuf is None:
            return None
        png = data if data.startswith(b"\x89PNG") else png_bytes(pixbuf)
        return self.store.add_image(png, pixbuf.get_width(), pixbuf.get_height(),
                                    thumbnail(pixbuf))

    def put_png(self, png):
        """Guarda uma imagem (ex.: captura de tela) no histórico e a deixa copiada."""
        item_id = self._add_image(png)
        if not item_id:
            return False
        ok = self.put(item_id)
        self.on_change()
        return ok

    # ----- devolver um item para a área de transferência -------------------

    def put(self, item_id, plain=False):
        item = self.store.get(item_id)
        if not item:
            return False
        payload = {}
        if item["kind"] == "image":
            try:
                payload["image/png"] = (self.store.images / item["image"]).read_bytes()
            except OSError:
                return False
        else:
            text = item["text"]
            if item["kind"] == "files":
                uris = text.split("\n")
                paths = "\n".join(
                    unquote(urlparse(u).path) if u.startswith("file://") else u for u in uris)
                if not plain:
                    payload[GNOME_FILES] = ("copy\n" + "\n".join(uris)).encode()
                    payload["text/uri-list"] = ("\r\n".join(uris) + "\r\n").encode()
                text = paths
            elif item["html"] and not plain:
                payload["text/html"] = item["html"].encode("utf-8", "replace")
            encoded = text.encode("utf-8", "replace")
            for name in TEXT_TARGETS:
                payload[name] = encoded
            payload["STRING"] = text.encode("latin-1", "replace")

        self._payload = payload
        selection = Gdk.SELECTION_CLIPBOARD
        Gtk.selection_clear_targets(self._owner, selection)
        for index, name in enumerate(payload):
            Gtk.selection_add_target(self._owner, selection, atom(name), index)
        if not Gtk.selection_owner_set(self._owner, selection, Gtk.get_current_event_time()):
            return False
        self.store.touch(item_id)
        return True

    def _on_selection_get(self, _widget, selection_data, _info, _time):
        target = selection_data.get_target()
        data = self._payload.get(target.name())
        if data is not None:
            selection_data.set(target, 8, data)
