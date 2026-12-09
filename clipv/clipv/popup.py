"""Janela flutuante que abre junto ao mouse."""

import re
import subprocess
import time

import cairo
from pathlib import Path

import gi
gi.require_version("GdkX11", "3.0")
from gi.repository import Gdk, GdkPixbuf, GdkX11, GLib, Gtk, Pango  # noqa: E402

from .clipboard import uri_name  # noqa: E402
from .themes import brand_markup, logo_image  # noqa: E402

SHOT_COMMAND = Path.home() / ".local" / "bin" / "cirqueirashot"
MARGIN = 14  # espaço transparente em volta do cartão, onde aparece a sombra

CHIPS = (("all", "Tudo"), ("text", "Texto"), ("image", "Imagens"),
         ("link", "Links"), ("files", "Arquivos"), ("pinned", "Fixados"))

# Terminais colam com Ctrl+Shift+V.
TERMINALS = ("terminal", "terminator", "tilix", "konsole", "kitty", "alacritty",
             "wezterm", "ghostty", "ptyxis", "xterm", "urxvt", "guake", "tilda")


def ago(timestamp):
    seconds = max(0, time.time() - timestamp)
    if seconds < 60:
        return "agora"
    if seconds < 3600:
        return f"há {int(seconds // 60)} min"
    if seconds < 86400:
        return f"há {int(seconds // 3600)} h"
    return time.strftime("%d/%m/%Y %H:%M", time.localtime(timestamp))


def run(*command):
    try:
        return subprocess.run(command, capture_output=True, text=True, timeout=2).stdout.strip()
    except (OSError, subprocess.TimeoutExpired):
        return ""


def icon_button(icon, tooltip, callback, danger=False):
    button = Gtk.Button()
    if danger:
        button.get_style_context().add_class("danger")
    button.add(Gtk.Image.new_from_icon_name(icon, Gtk.IconSize.MENU))
    button.set_tooltip_text(tooltip)
    button.set_can_focus(False)
    button.connect("clicked", lambda _b: callback())
    return button


class Popup(Gtk.Window):
    def __init__(self, app):
        super().__init__(title="ClipV", application=app)
        self.app = app
        self.store = app.store
        self.config = app.config
        self.kind = "all"
        self._previous_window = ""
        self._shown_at = 0.0

        self.set_name("clipv-popup")
        self.set_decorated(False)
        self.set_resizable(False)
        self.set_skip_taskbar_hint(True)
        self.set_skip_pager_hint(True)
        self.set_keep_above(True)
        self.set_type_hint(Gdk.WindowTypeHint.UTILITY)
        visual = self.get_screen().get_rgba_visual()
        if visual:
            self.set_visual(visual)
        self.set_app_paintable(True)
        self.connect("draw", self._draw_background)

        self._build()
        self.connect("key-press-event", self._on_key)
        self.connect("focus-out-event", self._on_focus_out)
        self.connect("delete-event", lambda *_: self.hide() or True)

    def _draw_background(self, _widget, context):
        context.set_source_rgba(0, 0, 0, 0)
        context.set_operator(cairo.OPERATOR_SOURCE)
        context.paint()
        context.set_operator(cairo.OPERATOR_OVER)
        return False

    def _build(self):
        root = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8, name="root")
        self.add(root)

        header = Gtk.Box(spacing=4)
        header.pack_start(logo_image(26), False, False, 2)
        title = Gtk.Label(label="Área de transferência", xalign=0)
        title.get_style_context().add_class("title")
        header.pack_start(title, False, False, 6)
        self.paused_label = Gtk.Label(label="  PAUSADO", no_show_all=True)
        self.paused_label.get_style_context().add_class("paused")
        header.pack_start(self.paused_label, False, False, 0)
        header.pack_end(icon_button("clipv-settings-symbolic", "Configurações",
                                    self._open_settings), False, False, 0)
        if SHOT_COMMAND.exists():  # só aparece se o CirqueiraX Shot estiver instalado
            header.pack_end(icon_button("clipv-camera-symbolic", "Capturar a tela (Print)",
                                        self.app.start_shot), False, False, 0)
        header.pack_end(icon_button("clipv-clear-symbolic",
                                    "Limpar lista (os itens continuam guardados)",
                                    self.app.clear_list), False, False, 0)
        self.pause_button = icon_button("clipv-pause-symbolic", "Pausar captura",
                                        self.app.toggle_pause)
        header.pack_end(self.pause_button, False, False, 0)
        root.pack_start(header, False, False, 0)

        self.search = Gtk.SearchEntry(placeholder_text="Buscar em todo o histórico…")
        self.search.connect("changed", lambda _e: self.refresh())
        root.pack_start(self.search, False, False, 0)

        chips = Gtk.Box(spacing=4)
        self.chips = {}
        for key, label in CHIPS:
            chip = Gtk.RadioButton.new_with_label_from_widget(self.chips.get("all"), label)
            chip.set_mode(False)
            chip.set_can_focus(False)
            chip.get_style_context().add_class("chip")
            chip.connect("toggled", self._on_chip, key)
            self.chips[key] = chip
            chips.pack_start(chip, False, False, 0)
        root.pack_start(chips, False, False, 0)

        scroll = Gtk.ScrolledWindow()
        scroll.set_policy(Gtk.PolicyType.NEVER, Gtk.PolicyType.AUTOMATIC)
        self.listbox = Gtk.ListBox()
        self.listbox.set_selection_mode(Gtk.SelectionMode.BROWSE)
        self.listbox.connect("row-activated", lambda _l, row: self.choose(row.item_id))
        self.empty = Gtk.Label(justify=Gtk.Justification.CENTER)
        self.empty.get_style_context().add_class("dim")
        self.empty.show()
        self.listbox.set_placeholder(self.empty)
        scroll.add(self.listbox)
        self.listbox.set_adjustment(scroll.get_vadjustment())
        root.pack_start(scroll, True, True, 0)

        footer = Gtk.Box(spacing=8)
        hint = Gtk.Label(label="Enter cola · Shift+Enter sem formatação · Del apaga", xalign=0)
        hint.get_style_context().add_class("dim")
        hint.set_ellipsize(Pango.EllipsizeMode.END)
        footer.pack_start(hint, True, True, 2)
        brand = Gtk.Label()
        brand.set_markup(brand_markup())
        brand.get_style_context().add_class("brand")
        footer.pack_end(brand, False, False, 2)
        root.pack_start(footer, False, False, 0)
        root.show_all()

    # ----- conteúdo --------------------------------------------------------

    def refresh(self, select=0):
        for row in self.listbox.get_children():
            row.destroy()
        images = self.config["show_images"]
        self.chips["image"].set_visible(images)
        paused = self.config["paused"]
        self.paused_label.set_visible(paused)
        image = self.pause_button.get_child()
        image.set_from_icon_name(f"clipv-{'play' if paused else 'pause'}-symbolic",
                                 Gtk.IconSize.MENU)
        self.pause_button.set_tooltip_text("Retomar captura" if paused else "Pausar captura")

        query = self.search.get_text()
        items = self.store.list(self.kind, query, self.config["max_items"], images)
        self.empty.set_text("Nada encontrado." if query.strip() or self.kind != "all"
                            else "Nada por aqui ainda.\nCopie algo com Ctrl+C.")
        for item in items:
            self.listbox.add(self._make_row(item))
        rows = self.listbox.get_children()
        if rows:
            self._select(rows[min(select, len(rows) - 1)])

    def _kind_badge(self, kind):
        icon = {"link": "clipv-kind-link-symbolic",
                "files": "clipv-kind-file-symbolic"}.get(kind, "clipv-kind-text-symbolic")
        badge = Gtk.Box()
        badge.get_style_context().add_class("kind")
        badge.set_size_request(32, 32)
        badge.set_valign(Gtk.Align.START)
        image = Gtk.Image.new_from_icon_name(icon, Gtk.IconSize.MENU)
        badge.pack_start(image, True, True, 0)
        return badge

    def _make_row(self, item):
        row = Gtk.ListBoxRow()
        row.item_id = item["id"]
        row.pinned = bool(item["pinned"])
        card = Gtk.Box(spacing=9)
        card.get_style_context().add_class("card")
        if row.pinned:
            card.get_style_context().add_class("pinned")
        body = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=4)
        meta = ""

        if item["kind"] == "image":
            body.pack_start(self._image_preview(item), False, False, 0)
            meta = f"Imagem {item['width']}×{item['height']}"
        elif item["kind"] == "files":
            names = [uri_name(u) for u in item["text"].split("\n")]
            shown = "\n".join(names[:3]) + ("\n…" if len(names) > 3 else "")
            card.pack_start(self._kind_badge("files"), False, False, 0)
            body.pack_start(self._text_label(shown), False, False, 0)
            meta = "Arquivo" if len(names) == 1 else "Arquivos"
        else:
            text = item["text"].strip().replace("\t", "    ")
            label = self._text_label(text)
            if item["kind"] == "color":
                line = Gtk.Box(spacing=8)
                line.pack_start(self._swatch(text), False, False, 0)
                line.pack_start(label, True, True, 0)
                body.pack_start(line, False, False, 0)
                meta = "Cor"
            else:
                card.pack_start(self._kind_badge(item["kind"]), False, False, 0)
                if item["kind"] == "link":
                    label.get_style_context().add_class("link")
                    meta = "Link"
                body.pack_start(label, False, False, 0)
            if item["length"] > 600:
                meta = f"{item['length']:,} caracteres".replace(",", ".")

        parts = [p for p in (meta, ago(item["used_at"])) if p]
        if item["hidden"]:
            parts.append("arquivado")
        info = Gtk.Label(label=" · ".join(parts), xalign=0)
        info.get_style_context().add_class("meta")
        body.pack_end(info, False, False, 0)
        card.pack_start(body, True, True, 0)

        buttons = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=2)
        pin = icon_button("clipv-pin-symbolic", "Desafixar" if row.pinned else "Fixar",
                          lambda: self._toggle_pin(row))
        if row.pinned:
            pin.get_style_context().add_class("active")
        buttons.pack_start(pin, False, False, 0)
        buttons.pack_start(icon_button("clipv-trash-symbolic", "Apagar para sempre",
                                       lambda: self._delete(row), danger=True),
                           False, False, 0)
        card.pack_end(buttons, False, False, 0)
        row.add(card)
        row.show_all()
        return row

    def _text_label(self, text):
        label = Gtk.Label(label=text, xalign=0, yalign=0)
        label.set_line_wrap(True)
        label.set_line_wrap_mode(Pango.WrapMode.WORD_CHAR)
        label.set_lines(3)
        label.set_ellipsize(Pango.EllipsizeMode.END)
        label.set_max_width_chars(1)  # impede textos longos de alargar a janela
        label.set_hexpand(True)
        return label

    def _image_preview(self, item):
        try:
            pixbuf = GdkPixbuf.Pixbuf.new_from_file(str(self.store.thumbs / item["image"]))
        except GLib.Error:
            return self._text_label("(imagem não encontrada)")
        max_w, max_h = self.config["width"] - 90, 120
        scale = min(1.0, max_w / pixbuf.get_width(), max_h / pixbuf.get_height())
        factor = self.get_scale_factor()
        scaled = pixbuf.scale_simple(max(1, int(pixbuf.get_width() * scale * factor)),
                                     max(1, int(pixbuf.get_height() * scale * factor)),
                                     GdkPixbuf.InterpType.BILINEAR)
        surface = Gdk.cairo_surface_create_from_pixbuf(scaled, factor, None)
        image = Gtk.Image.new_from_surface(surface)
        image.set_halign(Gtk.Align.START)
        return image

    def _swatch(self, text):
        color = Gdk.RGBA()
        value = text
        if re.fullmatch(r"#[0-9a-fA-F]{8}", value):
            value = value[:7]
        valid = color.parse(value)
        area = Gtk.DrawingArea()
        area.set_size_request(28, 28)
        area.set_valign(Gtk.Align.CENTER)

        def draw(_area, context):
            if valid:
                Gdk.cairo_set_source_rgba(context, color)
                context.arc(14, 14, 13, 0, 6.2832)
                context.fill()
        area.connect("draw", draw)
        return area

    # ----- abrir e fechar --------------------------------------------------

    def toggle(self):
        if self.get_visible():
            self.hide()
        else:
            self.open()

    def open(self):
        self._previous_window = run("xdotool", "getactivewindow")
        self.search.set_text("")
        if self.kind != "all":
            self.chips["all"].set_active(True)
        size = (self.config["width"] + 2 * MARGIN, self.config["height"] + 2 * MARGIN)
        self.set_size_request(*size)
        self.resize(*size)
        self.refresh()
        x, y = self._position()
        self.move(x, y)
        self._shown_at = time.monotonic()
        self.show()
        self.move(x, y)
        window = self.get_window()
        # Horário do servidor X: evita que o gerenciador de janelas negue o foco.
        stamp = GdkX11.x11_get_server_time(window)
        self.present_with_time(stamp)
        window.focus(stamp)
        self.search.grab_focus()
        self.listbox.get_adjustment().set_value(0)

    def _position(self):
        display = Gdk.Display.get_default()
        _screen, px, py = display.get_default_seat().get_pointer().get_position()
        area = display.get_monitor_at_point(px, py).get_workarea()
        width = self.config["width"] + 2 * MARGIN
        height = self.config["height"] + 2 * MARGIN
        x = min(px - MARGIN, area.x + area.width - width + MARGIN - 8)
        y = py - MARGIN + 6
        if y + height > area.y + area.height + MARGIN - 8:
            y = min(py - height + MARGIN - 6, area.y + area.height - height + MARGIN - 8)
        return max(area.x - MARGIN + 8, x), max(area.y - MARGIN + 8, y)

    def _on_focus_out(self, *_args):
        def check():
            if self.get_visible() and not self.is_active():
                self.hide()
            return False
        # Pequena folga: o atalho de teclado pode tirar o foco por um instante.
        delay = 400 if time.monotonic() - self._shown_at < 0.4 else 100
        GLib.timeout_add(delay, check)
        return False

    def _open_settings(self):
        self.hide()
        self.app.open_settings()

    # ----- ações -----------------------------------------------------------

    def choose(self, item_id, plain=False):
        if not self.app.watcher.put(item_id, plain):
            return
        self.hide()
        if self.config["auto_paste"] and self._previous_window:
            GLib.timeout_add(80, self._paste, self._previous_window)

    def _paste(self, window_id):
        wm_class = run("xprop", "-id", window_id, "WM_CLASS").lower()
        if not wm_class or "clipv" in wm_class:
            return False
        keys = "ctrl+shift+v" if any(t in wm_class for t in TERMINALS) else "ctrl+v"
        subprocess.Popen(["xdotool", "windowactivate", "--sync", window_id,
                          "key", "--clearmodifiers", keys])
        return False

    def _on_chip(self, button, key):
        if button.get_active():
            self.kind = key
            self.refresh()
            self.search.grab_focus_without_selecting()

    def _index(self, row):
        return row.get_index() if row else 0

    def _toggle_pin(self, row):
        self.store.set_pinned(row.item_id, not row.pinned)
        self.refresh(self._index(row))

    def _delete(self, row):
        index = self._index(row)
        self.store.delete(row.item_id)
        self.refresh(index)

    def _select(self, row):
        self.listbox.select_row(row)
        adjustment = self.listbox.get_adjustment()

        def scroll():
            if row.get_parent() is None:
                return False
            allocation = row.get_allocation()
            if allocation.height > 1:
                adjustment.clamp_page(allocation.y, allocation.y + allocation.height)
            return False
        GLib.idle_add(scroll)

    def _move_selection(self, step):
        rows = self.listbox.get_children()
        if not rows:
            return
        current = self.listbox.get_selected_row()
        index = rows.index(current) + step if current in rows else 0
        self._select(rows[max(0, min(index, len(rows) - 1))])

    def _on_key(self, _widget, event):
        key = event.keyval
        ctrl = event.state & Gdk.ModifierType.CONTROL_MASK
        shift = event.state & Gdk.ModifierType.SHIFT_MASK
        row = self.listbox.get_selected_row()

        if key == Gdk.KEY_Escape:
            self.hide()
        elif key == Gdk.KEY_Down:
            self._move_selection(1)
        elif key == Gdk.KEY_Up:
            self._move_selection(-1)
        elif key == Gdk.KEY_Page_Down:
            self._move_selection(5)
        elif key == Gdk.KEY_Page_Up:
            self._move_selection(-5)
        elif key in (Gdk.KEY_Return, Gdk.KEY_KP_Enter):
            if row:
                self.choose(row.item_id, plain=bool(shift))
        elif key in (Gdk.KEY_Tab, Gdk.KEY_ISO_Left_Tab):
            keys = [k for k, _ in CHIPS if self.chips[k].get_visible()]
            step = -1 if key == Gdk.KEY_ISO_Left_Tab else 1
            index = keys.index(self.kind) if self.kind in keys else 0
            self.chips[keys[(index + step) % len(keys)]].set_active(True)
        elif key == Gdk.KEY_Delete and row and \
                self.search.get_position() >= len(self.search.get_text()):
            self._delete(row)
        elif ctrl and key in (Gdk.KEY_p, Gdk.KEY_P) and row:
            self._toggle_pin(row)
        elif ctrl and Gdk.KEY_1 <= key <= Gdk.KEY_9:
            rows = self.listbox.get_children()
            if key - Gdk.KEY_1 < len(rows):
                self.choose(rows[key - Gdk.KEY_1].item_id)
        else:
            return False
        return True
