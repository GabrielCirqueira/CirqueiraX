"""Captura de tela: congela a tela, deixa escolher a área e anotar por cima."""

import io
import math
import os
import subprocess
import time

import cairo
import gi
gi.require_version("Gdk", "3.0")
gi.require_version("Gtk", "3.0")
gi.require_version("PangoCairo", "1.0")
from gi.repository import Gdk, GLib, Gtk, Pango, PangoCairo  # noqa: E402

try:
    gi.require_version("Wnck", "3.0")
    from gi.repository import Wnck
except (ValueError, ImportError):
    Wnck = None

from .themes import ACCENTS, BRAND, brand_markup, logo_image  # noqa: E402

COLORS = ["#ff3b30", "#ffcc00", "#00ba9c", "#0a84ff", "#ffffff", "#111111"]
COLOR_NAMES = ["Vermelho", "Amarelo", "Verde cirqueiraX", "Azul", "Branco", "Preto"]
SIZES = [3, 5, 8]
SIZE_NAMES = ["Fino", "Médio", "Grosso"]

TOOLS = [
    ("select", "Mover / ajustar a área (V)"),
    ("pen", "Pincel (P)"),
    ("highlight", "Marca-texto (H)"),
    ("line", "Linha (L)"),
    ("arrow", "Seta (A)"),
    ("rect", "Retângulo (R)"),
    ("ellipse", "Elipse (E)"),
    ("text", "Texto (T)"),
    ("number", "Numeração (N)"),
    ("blur", "Ocultar / pixelar (B)"),
]
LETTERS = {"v": "select", "p": "pen", "h": "highlight", "l": "line", "a": "arrow",
           "r": "rect", "e": "ellipse", "t": "text", "n": "number", "b": "blur"}
SHAPES = ("line", "arrow", "rect", "ellipse", "blur")
HANDLE_CURSORS = {"nw": "nwse-resize", "se": "nwse-resize", "ne": "nesw-resize",
                  "sw": "nesw-resize", "n": "ns-resize", "s": "ns-resize",
                  "e": "ew-resize", "w": "ew-resize", "move": "move"}
PIXEL_BLOCK = 10


# ----- geometria e cor -------------------------------------------------------

def rgb(value):
    return tuple(int(value[i:i + 2], 16) / 255 for i in (1, 3, 5))


def luminance(color):
    return 0.299 * color[0] + 0.587 * color[1] + 0.114 * color[2]


def rect_of(p0, p1):
    x, y = min(p0[0], p1[0]), min(p0[1], p1[1])
    return [x, y, abs(p1[0] - p0[0]), abs(p1[1] - p0[1])]


def snap_angle(p0, p):
    """Linhas retas em múltiplos de 45° (segurando Shift)."""
    dx, dy = p[0] - p0[0], p[1] - p0[1]
    step = math.pi / 4
    angle = round(math.atan2(dy, dx) / step) * step
    length = math.hypot(dx, dy)
    return (p0[0] + length * math.cos(angle), p0[1] + length * math.sin(angle))


def square_to(p0, p):
    side = max(abs(p[0] - p0[0]), abs(p[1] - p0[1]))
    return (p0[0] + math.copysign(side, p[0] - p0[0] or 1),
            p0[1] + math.copysign(side, p[1] - p0[1] or 1))


def rounded_rect(ctx, x, y, w, h, radius):
    ctx.new_sub_path()
    ctx.arc(x + w - radius, y + radius, radius, -math.pi / 2, 0)
    ctx.arc(x + w - radius, y + h - radius, radius, 0, math.pi / 2)
    ctx.arc(x + radius, y + h - radius, radius, math.pi / 2, math.pi)
    ctx.arc(x + radius, y + radius, radius, math.pi, 3 * math.pi / 2)
    ctx.close_path()


def font_px(width):
    return int(10 + width * 4)


def font_description(px):
    desc = Pango.FontDescription()
    desc.set_family("Poppins, Sans")
    desc.set_weight(Pango.Weight.SEMIBOLD)
    desc.set_absolute_size(px * Pango.SCALE)
    return desc


# ----- desenho das anotações (usado na tela e na exportação) -----------------

def draw_annotation(ctx, a, base, scale):
    kind, color, width, pts = a["type"], rgb(a["color"]), a["width"], a["pts"]
    ctx.save()
    ctx.new_path()  # save() não guarda o caminho: sem isso o desenho anterior "vaza"
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.set_source_rgb(*color)
    ctx.set_line_width(width)
    (x0, y0), (x1, y1) = pts[0], pts[-1]

    if kind in ("pen", "highlight"):
        if kind == "highlight":
            ctx.set_source_rgba(*color, 0.4)
            ctx.set_line_width(width * 4)
            ctx.set_line_cap(cairo.LINE_CAP_BUTT)
        if len(pts) == 1:
            ctx.arc(x0, y0, ctx.get_line_width() / 2, 0, 2 * math.pi)
            ctx.fill()
        else:
            ctx.move_to(x0, y0)
            cur = pts[0]
            for i in range(1, len(pts) - 1):  # curvas suaves pelos pontos médios
                mid = ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                q = pts[i]
                ctx.curve_to(cur[0] + 2 / 3 * (q[0] - cur[0]), cur[1] + 2 / 3 * (q[1] - cur[1]),
                             mid[0] + 2 / 3 * (q[0] - mid[0]), mid[1] + 2 / 3 * (q[1] - mid[1]),
                             mid[0], mid[1])
                cur = mid
            ctx.line_to(x1, y1)
            ctx.stroke()

    elif kind == "line":
        ctx.move_to(x0, y0)
        ctx.line_to(x1, y1)
        ctx.stroke()

    elif kind == "arrow":
        length = math.hypot(x1 - x0, y1 - y0)
        if length >= 2:
            angle = math.atan2(y1 - y0, x1 - x0)
            head = min(length * 0.9, 14 + width * 3)
            ctx.move_to(x0, y0)
            ctx.line_to(x1 - math.cos(angle) * head * 0.7, y1 - math.sin(angle) * head * 0.7)
            ctx.stroke()
            ctx.move_to(x1, y1)
            for side in (-0.42, 0.42):
                ctx.line_to(x1 - head * math.cos(angle + side), y1 - head * math.sin(angle + side))
            ctx.close_path()
            ctx.fill()

    elif kind == "rect":
        x, y, w, h = rect_of(pts[0], pts[-1])
        ctx.set_line_join(cairo.LINE_JOIN_MITER)
        ctx.rectangle(x, y, w, h)
        ctx.stroke()

    elif kind == "ellipse":
        x, y, w, h = rect_of(pts[0], pts[-1])
        if w > 1 and h > 1:
            steps = 96
            for i in range(steps + 1):
                t = 2 * math.pi * i / steps
                px, py = x + w / 2 + w / 2 * math.cos(t), y + h / 2 + h / 2 * math.sin(t)
                (ctx.move_to if i == 0 else ctx.line_to)(px, py)
            ctx.close_path()
            ctx.stroke()

    elif kind == "text":
        layout = PangoCairo.create_layout(ctx)
        layout.set_font_description(font_description(font_px(width)))
        layout.set_text(a["text"], -1)
        ctx.move_to(x0, y0)
        PangoCairo.layout_path(ctx, layout)
        halo = (0, 0, 0) if luminance(color) > 0.6 else (1, 1, 1)
        ctx.set_source_rgb(*halo)
        ctx.set_line_width(4)
        ctx.stroke_preserve()
        ctx.set_source_rgb(*color)
        ctx.fill()

    elif kind == "number":
        radius = 9 + width * 2
        ctx.arc(x0, y0, radius, 0, 2 * math.pi)
        ctx.fill_preserve()
        ctx.set_source_rgb(*((0.07, 0.07, 0.07) if luminance(color) > 0.6 else (1, 1, 1)))
        ctx.set_line_width(2.5)
        ctx.stroke()
        layout = PangoCairo.create_layout(ctx)
        layout.set_font_description(font_description(int(radius * 1.15)))
        layout.set_text(str(a["text"]), -1)
        tw, th = layout.get_pixel_size()
        ctx.move_to(x0 - tw / 2, y0 - th / 2)
        ctx.set_source_rgb(*((0.07, 0.07, 0.07) if luminance(color) > 0.6 else (1, 1, 1)))
        PangoCairo.show_layout(ctx, layout)

    elif kind == "blur":
        x, y, w, h = rect_of(pts[0], pts[-1])
        if w >= 2 and h >= 2:
            small = cairo.ImageSurface(cairo.FORMAT_ARGB32, int(w / PIXEL_BLOCK) + 2,
                                       int(h / PIXEL_BLOCK) + 2)
            sctx = cairo.Context(small)
            sctx.scale(1 / PIXEL_BLOCK, 1 / PIXEL_BLOCK)
            sctx.translate(-x, -y)
            sctx.scale(1 / scale, 1 / scale)
            sctx.set_source_surface(base, 0, 0)
            sctx.paint()
            ctx.rectangle(x, y, w, h)
            ctx.clip()
            ctx.translate(x, y)
            ctx.scale(PIXEL_BLOCK, PIXEL_BLOCK)
            pattern = cairo.SurfacePattern(small)
            pattern.set_filter(cairo.FILTER_NEAREST)
            pattern.set_extend(cairo.EXTEND_PAD)
            ctx.set_source(pattern)
            ctx.paint()
    ctx.restore()


# ----- sessão de captura -----------------------------------------------------

class Shot:
    def __init__(self, app):
        self.app = app
        self.config = app.config
        self.closed = False
        display = Gdk.Display.get_default()
        root = Gdk.get_default_root_window()
        self.W, self.H = root.get_width(), root.get_height()
        # Congela a tela AGORA, antes de qualquer janela nossa aparecer.
        pixbuf = Gdk.pixbuf_get_from_window(root, 0, 0, self.W, self.H)
        if pixbuf is None:
            raise RuntimeError("não foi possível capturar a tela")
        self.scale = max(1, round(pixbuf.get_width() / self.W))
        self.base = Gdk.cairo_surface_create_from_pixbuf(pixbuf, 1, None)
        self.windows = self._list_windows()

        self.region = None          # [x, y, w, h] em pixels lógicos
        self.tool = "select"
        self.annos, self.redo, self.current = [], [], None
        self.drag = None
        self.finishing = False
        self.intro, self.outro, self.flash = 0.0, 0.0, 0.0
        self.edit_widgets = []
        self.backup = None
        self.hover = None
        self.text_view = None
        self.text_pos = None
        self.cursor_name = None
        self.color_idx = min(max(self.config["shot_color"], 0), len(COLORS) - 1)
        self.size_idx = min(max(self.config["shot_size"], 0), len(SIZES) - 1)
        self.accent = rgb(ACCENTS.get(self.config["accent"], ACCENTS["cirqueirax"])[1])

        _screen, px, py = display.get_default_seat().get_pointer().get_position()
        self.hint_center = display.get_monitor_at_point(px, py).get_geometry()

        self._build_window()
        self._grab(display, 0)
        self.animate(0.24, self._intro_step)

    # ----- animação --------------------------------------------------------

    def animate(self, duration, update, done=None):
        start = time.monotonic()

        def tick():
            if self.closed:
                return False
            t = min(1.0, (time.monotonic() - start) / duration)
            update(1 - (1 - t) ** 3)  # desacelera no fim
            self.area.queue_draw()
            if t >= 1.0:
                if done:
                    done()
                return False
            return True
        GLib.timeout_add(16, tick)

    def _intro_step(self, e):
        self.intro = e
        self._place_bar(e)
        self.bar.set_opacity(e)

    # ----- janelas abertas (clicar numa janela seleciona ela inteira) ------

    def _list_windows(self):
        found = []
        if Wnck is None:
            return found
        try:
            Wnck.set_client_type(Wnck.ClientType.PAGER)
            screen = Wnck.Screen.get_default()
            screen.force_update()
            workspace = screen.get_active_workspace()
            allowed = (Wnck.WindowType.NORMAL, Wnck.WindowType.DIALOG, Wnck.WindowType.UTILITY)
            for window in reversed(screen.get_windows_stacked()):
                if window.is_minimized() or window.get_window_type() not in allowed:
                    continue
                if workspace and not window.is_on_workspace(workspace):
                    continue
                x, y, w, h = window.get_geometry()
                s = self.scale
                found.append(self._clamp_rect([x / s, y / s, w / s, h / s]))
        except Exception:
            pass
        return found

    # ----- janela e barra de ferramentas -----------------------------------

    def _build_window(self):
        self.win = Gtk.Window(type=Gtk.WindowType.POPUP)  # sem moldura nem gerenciador
        self.win.set_name("cshot-shot")
        self.win.set_app_paintable(True)
        self.win.add_events(Gdk.EventMask.KEY_PRESS_MASK)
        self.win.connect("key-press-event", self._on_key)

        overlay = Gtk.Overlay()
        self.area = Gtk.DrawingArea()
        self.area.set_size_request(self.W, self.H)
        self.area.add_events(Gdk.EventMask.BUTTON_PRESS_MASK | Gdk.EventMask.BUTTON_RELEASE_MASK
                             | Gdk.EventMask.POINTER_MOTION_MASK)
        self.area.connect("draw", self._on_draw)
        self.area.connect("button-press-event", self._on_press)
        self.area.connect("button-release-event", self._on_release)
        self.area.connect("motion-notify-event", self._on_motion)
        overlay.add(self.area)

        self.fixed = Gtk.Fixed()
        overlay.add_overlay(self.fixed)
        overlay.set_overlay_pass_through(self.fixed, True)
        self.win.add(overlay)

        self.bar = self._build_toolbar()
        self.fixed.put(self.bar, 0, 0)
        self.win.show_all()
        self.bar_geom = self._bar_geometry()
        self.bar.set_opacity(0)
        self._place_bar(0)
        self._sync_bar(False)
        self.win.move(0, 0)
        self.win.resize(self.W, self.H)
        self._set_cursor("crosshair")

    def _icon_button(self, icon, tip, callback=None, toggle_group=False, group=None):
        if toggle_group:
            button = Gtk.RadioButton.new_from_widget(group)
            button.set_mode(False)
        else:
            button = Gtk.Button()
        button.add(Gtk.Image.new_from_icon_name(f"cshot-{icon}-symbolic", Gtk.IconSize.LARGE_TOOLBAR))
        button.set_tooltip_text(tip)
        button.set_can_focus(False)  # o foco fica na captura: Enter não "clica" botões
        if callback:
            button.connect("clicked", lambda _b: callback())
        return button

    def _separator(self):
        sep = Gtk.Separator(orientation=Gtk.Orientation.VERTICAL)
        sep.set_margin_start(2)
        sep.set_margin_end(2)
        return sep

    def _build_toolbar(self):
        bar = Gtk.Box(spacing=2)
        bar.set_name("cshot-shot-bar")

        self.brand_box = Gtk.Box(spacing=7)
        self.brand_box.pack_start(logo_image(20), False, False, 0)
        name = Gtk.Label()
        name.set_markup(brand_markup())
        name.get_style_context().add_class("brand")
        self.brand_box.pack_start(name, False, False, 0)
        self.brand_sep = self._separator()
        bar.pack_start(self.brand_box, False, False, 6)
        bar.pack_start(self.brand_sep, False, False, 2)

        self.tool_buttons, group = {}, None
        for name, tip in TOOLS:
            button = self._icon_button(f"tool-{name}", tip, toggle_group=True, group=group)
            group = group or button
            button.connect("toggled", lambda b, n=name: b.get_active() and self.set_tool(n))
            self.tool_buttons[name] = button
            bar.pack_start(button, False, False, 0)
        bar.pack_start(self._separator(), False, False, 0)

        self.color_buttons, group = [], None
        for index, color in enumerate(COLORS):
            button = Gtk.RadioButton.new_from_widget(group)
            group = group or button
            button.set_mode(False)
            button.set_can_focus(False)
            button.set_tooltip_text(COLOR_NAMES[index])
            button.set_valign(Gtk.Align.CENTER)
            button.get_style_context().add_class("swatch")
            button.get_style_context().add_class(f"c{index}")
            button.set_active(index == self.color_idx)
            button.connect("toggled", lambda b, i=index: b.get_active() and self.set_color(i))
            self.color_buttons.append(button)
            bar.pack_start(button, False, False, 1)
        bar.pack_start(self._separator(), False, False, 0)

        group = None
        self.size_buttons = []
        for index in range(len(SIZES)):
            button = self._icon_button(f"size-{index + 1}", f"Espessura: {SIZE_NAMES[index]}",
                                       toggle_group=True, group=group)
            group = group or button
            button.set_active(index == self.size_idx)
            button.connect("toggled", lambda b, i=index: b.get_active() and self.set_size(i))
            self.size_buttons.append(button)
            bar.pack_start(button, False, False, 0)
        bar.pack_start(self._separator(), False, False, 0)

        self.undo_button = self._icon_button("undo", "Desfazer (Ctrl+Z)", self.undo)
        self.redo_button = self._icon_button("redo", "Refazer (Ctrl+Y)", self.redo_last)
        bar.pack_start(self.undo_button, False, False, 0)
        bar.pack_start(self.redo_button, False, False, 0)
        bar.pack_start(self._separator(), False, False, 0)

        bar.pack_start(self._icon_button("saveas", "Salvar como… (Ctrl+S)", self.save_as),
                       False, False, 0)
        bar.pack_start(self._icon_button("close", "Cancelar (Esc)", self.close), False, False, 0)
        bar.pack_start(self._separator(), False, False, 0)

        copy = Gtk.Button()
        content = Gtk.Box(spacing=8)
        content.pack_start(Gtk.Image.new_from_icon_name("cshot-copy-symbolic",
                                                        Gtk.IconSize.LARGE_TOOLBAR),
                           False, False, 0)
        content.pack_start(Gtk.Label(label="Copiar"), False, False, 0)
        copy.add(content)
        copy.get_style_context().add_class("primary")
        copy.set_tooltip_text("Copiar (Enter ou Espaço)")
        copy.set_can_focus(False)
        copy.connect("clicked", lambda _b: self.finish())
        bar.pack_start(copy, False, False, 2)

        self.edit_widgets = (list(self.tool_buttons.values()) + self.color_buttons
                             + self.size_buttons)
        self._update_history_buttons()
        return bar

    def _bar_geometry(self):
        self.bar.show_all()
        g = self.hint_center
        _min, bar_w = self.bar.get_preferred_width()
        if bar_w > g.width - 24:  # monitor pequeno: some com as espessuras
            for button in self.size_buttons:
                button.hide()
            _min, bar_w = self.bar.get_preferred_width()
        if bar_w > g.width - 24:  # ainda não coube: tira a marca da barra
            self.brand_box.hide()
            self.brand_sep.hide()
            _min, bar_w = self.bar.get_preferred_width()
        _min, bar_h = self.bar.get_preferred_height()
        return (int(g.x + (g.width - bar_w) / 2), g.y + 16, bar_w, bar_h)

    def _place_bar(self, progress):
        """0 = escondida acima da tela, 1 = no lugar (topo, centralizada)."""
        x, y, _w, h = self.bar_geom
        hidden = self.hint_center.y - h - 6
        self.fixed.move(self.bar, x, int(hidden + (y - hidden) * progress))

    def _sync_bar(self, enabled):
        """Antes de existir uma área, só copiar/salvar/cancelar funcionam."""
        for widget in self.edit_widgets:
            widget.set_sensitive(enabled)

    # ----- tela cheia: captura do teclado e mouse --------------------------

    def _grab(self, display, attempt):
        seat = display.get_default_seat()
        status = seat.grab(self.win.get_window(), Gdk.SeatCapabilities.ALL, True,
                           None, None, None)
        if status != Gdk.GrabStatus.SUCCESS and attempt < 10:
            GLib.timeout_add(40, lambda: self._grab(display, attempt + 1) and False)

    def close(self, *_args):
        if self.closed:
            return
        self.closed = True
        Gdk.Display.get_default().get_default_seat().ungrab()
        self.win.destroy()
        self.app.shot_closed()

    # ----- ferramentas -----------------------------------------------------

    def set_tool(self, name):
        self.commit_text()
        self.tool = name
        if self.tool_buttons[name].get_active() is False:
            self.tool_buttons[name].set_active(True)
        self._set_cursor("crosshair")
        self.area.queue_draw()

    def set_color(self, index):
        self.color_idx = index
        self.config["shot_color"] = index
        if not self.color_buttons[index].get_active():
            self.color_buttons[index].set_active(True)

    def set_size(self, index):
        self.size_idx = index
        self.config["shot_size"] = index

    def _set_cursor(self, name):
        if name == self.cursor_name:
            return
        self.cursor_name = name
        window = self.area.get_window()
        if window:
            window.set_cursor(Gdk.Cursor.new_from_name(Gdk.Display.get_default(), name))

    def _update_history_buttons(self):
        self.undo_button.set_sensitive(bool(self.annos))
        self.redo_button.set_sensitive(bool(self.redo))

    def undo(self):
        self.commit_text()
        if self.annos:
            self.redo.append(self.annos.pop())
            self._update_history_buttons()
            self.area.queue_draw()

    def redo_last(self):
        if self.redo:
            self.annos.append(self.redo.pop())
            self._update_history_buttons()
            self.area.queue_draw()

    def _add(self, anno):
        self.annos.append(anno)
        self.redo.clear()
        self._update_history_buttons()
        self.area.queue_draw()

    def _new_anno(self, kind, pts, text=""):
        return {"type": kind, "color": COLORS[self.color_idx],
                "width": SIZES[self.size_idx], "pts": pts, "text": text}

    # ----- texto digitado direto na imagem ---------------------------------

    def begin_text(self, x, y):
        self.commit_text()
        color = COLORS[self.color_idx]
        px = font_px(SIZES[self.size_idx])
        view = Gtk.TextView()
        view.set_name("cshot-shot-text")
        view.set_wrap_mode(Gtk.WrapMode.NONE)
        backdrop = "rgba(0,0,0,0.45)" if luminance(rgb(color)) > 0.6 else "rgba(255,255,255,0.6)"
        provider = Gtk.CssProvider()
        provider.load_from_data((
            f"#cshot-shot-text, #cshot-shot-text text {{ color: {color}; background-color:"
            f" {backdrop}; font: bold {px}px Sans; padding: 4px; border-radius: 4px; }}"
        ).encode())
        view.get_style_context().add_provider(provider, Gtk.STYLE_PROVIDER_PRIORITY_USER + 2)
        view.connect("key-press-event", self._on_text_key)
        view.get_buffer().connect("changed", self._resize_text)
        self.text_view, self.text_pos = view, (x, y)
        self.fixed.put(view, int(x - 4), int(y - 4))
        self._resize_text()
        view.show()
        GLib.idle_add(lambda: view.grab_focus() and False)

    def _resize_text(self, *_args):
        view = self.text_view
        if view is None:
            return
        buf = view.get_buffer()
        text = buf.get_text(buf.get_start_iter(), buf.get_end_iter(), True) or " "
        layout = view.create_pango_layout(text)
        layout.set_font_description(font_description(font_px(SIZES[self.size_idx])))
        w, h = layout.get_pixel_size()
        view.set_size_request(max(110, w + 24), h + 12)

    def _on_text_key(self, _view, event):
        if event.keyval in (Gdk.KEY_Return, Gdk.KEY_KP_Enter) \
                and not event.state & Gdk.ModifierType.SHIFT_MASK:
            self.commit_text()
            return True
        if event.keyval == Gdk.KEY_Escape:
            self.commit_text(cancel=True)
            return True
        return False

    def commit_text(self, cancel=False):
        view = self.text_view
        if view is None:
            return
        buf = view.get_buffer()
        text = buf.get_text(buf.get_start_iter(), buf.get_end_iter(), True).rstrip()
        pos = self.text_pos
        self.text_view = None
        view.destroy()
        if text.strip() and not cancel:
            self._add(self._new_anno("text", [pos], text))
        self.area.queue_draw()

    # ----- seleção da área -------------------------------------------------

    def _clamp_rect(self, r):
        x, y = max(0, r[0]), max(0, r[1])
        w, h = min(r[2], self.W - x), min(r[3], self.H - y)
        return [int(x), int(y), int(max(w, 0)), int(max(h, 0))]

    def _clamp_point(self, p):
        return (min(max(p[0], 0), self.W), min(max(p[1], 0), self.H))

    def _inside_region(self, p):
        x, y, w, h = self.region
        return (min(max(p[0], x), x + w), min(max(p[1], y), y + h))

    def _handle_at(self, px, py):
        x, y, w, h = self.region
        tol = 8
        near_l, near_r = abs(px - x) <= tol, abs(px - (x + w)) <= tol
        near_t, near_b = abs(py - y) <= tol, abs(py - (y + h)) <= tol
        in_x, in_y = x - tol <= px <= x + w + tol, y - tol <= py <= y + h + tol
        if near_t and near_l:
            return "nw"
        if near_t and near_r:
            return "ne"
        if near_b and near_l:
            return "sw"
        if near_b and near_r:
            return "se"
        if near_t and in_x:
            return "n"
        if near_b and in_x:
            return "s"
        if near_l and in_y:
            return "w"
        if near_r and in_y:
            return "e"
        if x < px < x + w and y < py < y + h:
            return "move"
        return None

    def _select_monitor(self, animate=True):
        g = self.hint_center
        self._set_region([g.x, g.y, g.width, g.height], animate)

    def _ensure_region(self):
        if self.region is None:
            self._select_monitor(animate=False)

    def _set_region(self, region, animate=False):
        target = [int(v) for v in region]
        if self.tool != "select":
            self.set_tool("select")
        self._sync_bar(True)
        if animate and target[2] > 40 and target[3] > 40:
            x, y, w, h = target
            k = 0.03  # começa um pouco menor e encaixa
            start = [x + w * k, y + h * k, w * (1 - 2 * k), h * (1 - 2 * k)]

            def step(e):
                self.region = [int(start[i] + (target[i] - start[i]) * e) for i in range(4)]
            self.animate(0.15, step, done=lambda: setattr(self, "region", target))
        else:
            self.region = target
        self.area.queue_draw()

    # ----- eventos do mouse ------------------------------------------------

    def _on_press(self, _area, event):
        if self.finishing:
            return True
        if event.button == 3:  # botão direito: recomeça a seleção
            self.commit_text()
            self.region, self.annos, self.redo = None, [], []
            self._sync_bar(False)
            self._update_history_buttons()
            self.area.queue_draw()
            return True
        if event.button != 1:
            return False
        x, y = event.x, event.y
        self.commit_text()
        if self.region is None or (self.tool == "select" and not self._handle_at(x, y)):
            self.backup = self.region
            self.drag = ("new", (x, y))
            return True
        if self.tool == "select":
            handle = self._handle_at(x, y)
            self.drag = ("move" if handle == "move" else "resize", handle, (x, y),
                         list(self.region))
        elif self.tool == "text":
            if self._in_region(x, y):
                self.begin_text(*self._inside_region((x, y)))
        elif self.tool == "number":
            if self._in_region(x, y):
                count = 1 + sum(1 for a in self.annos if a["type"] == "number")
                self._add(self._new_anno("number", [self._inside_region((x, y))], count))
        elif self._in_region(x, y):
            point = self._inside_region((x, y))
            self.current = self._new_anno(self.tool, [point])
            self.drag = ("draw",)
        self.area.queue_draw()
        return True

    def _in_region(self, x, y):
        rx, ry, rw, rh = self.region
        return rx <= x <= rx + rw and ry <= y <= ry + rh

    def _on_motion(self, _area, event):
        x, y = event.x, event.y
        if self.drag is None:
            self._on_hover(x, y)
            return
        kind = self.drag[0]
        old = list(self.region) if self.region else None
        if kind == "new":
            self.region = self._clamp_rect(rect_of(self.drag[1], self._clamp_point((x, y))))
        elif kind == "move":
            _k, _h, start, old = self.drag
            nx = min(max(old[0] + x - start[0], 0), self.W - old[2])
            ny = min(max(old[1] + y - start[1], 0), self.H - old[3])
            self.region = [int(nx), int(ny), old[2], old[3]]
        elif kind == "resize":
            self._resize(self.drag[1], self.drag[2], self.drag[3], x, y)
        elif kind == "draw":
            self._extend_current((x, y), event.state & Gdk.ModifierType.SHIFT_MASK)
        self._redraw_region(old)

    def _redraw_region(self, old):
        """Repinta só o que mudou (antes: a tela inteira a cada movimento do mouse)."""
        new = self.region
        if old is None or new is None:
            self.area.queue_draw()
            return
        x1 = min(old[0], new[0]) - 70
        y1 = min(old[1], new[1]) - 70
        x2 = max(old[0] + old[2], new[0] + new[2]) + 70
        y2 = max(old[1] + old[3], new[1] + new[3]) + 70
        x1, y1 = max(int(x1), 0), max(int(y1), 0)
        self.area.queue_draw_area(x1, y1, int(x2) - x1, int(y2) - y1)

    def _resize(self, handle, start, old, x, y):
        left, top, right, bottom = old[0], old[1], old[0] + old[2], old[1] + old[3]
        dx, dy = x - start[0], y - start[1]
        if "w" in handle:
            left += dx
        if "e" in handle:
            right += dx
        if "n" in handle:
            top += dy
        if "s" in handle:
            bottom += dy
        self.region = self._clamp_rect(rect_of((left, top), (right, bottom)))

    def _extend_current(self, point, shift):
        cur = self.current
        point = self._inside_region(point)
        if cur["type"] in ("pen", "highlight"):
            last = cur["pts"][-1]
            if math.hypot(point[0] - last[0], point[1] - last[1]) >= 1.5:
                cur["pts"].append(point)
            return
        start = cur["pts"][0]
        if shift and cur["type"] in ("line", "arrow"):
            point = self._inside_region(snap_angle(start, point))
        elif shift and cur["type"] in ("rect", "ellipse", "blur"):
            point = self._inside_region(square_to(start, point))
        cur["pts"] = [start, point]

    def _on_hover(self, x, y):
        if self.region is None:
            hover = next((w for w in self.windows
                          if w[0] <= x <= w[0] + w[2] and w[1] <= y <= w[1] + w[3]), None)
            if hover != self.hover:
                self.hover = hover
                self.area.queue_draw()
            self._set_cursor("crosshair")
        elif self.tool == "select":
            handle = self._handle_at(x, y)
            self._set_cursor(HANDLE_CURSORS.get(handle, "crosshair"))
        else:
            self._set_cursor("text" if self.tool == "text" else "crosshair")

    def _on_release(self, _area, event):
        drag, self.drag = self.drag, None
        if drag is None:
            return True
        kind = drag[0]
        if kind == "new":
            r = self.region
            if r is None or r[2] < 4 or r[3] < 4:  # foi só um clique
                self.region = self.backup
                if self.region is None and self.hover:
                    self._set_region(self.hover, animate=True)
                elif self.region is not None:
                    self._sync_bar(True)
            else:
                self._set_region(r)
        elif kind in ("move", "resize"):
            self._sync_bar(True)
        elif kind == "draw":
            cur, self.current = self.current, None
            pts = cur["pts"]
            tiny = len(pts) > 1 and cur["type"] in SHAPES \
                and math.hypot(pts[-1][0] - pts[0][0], pts[-1][1] - pts[0][1]) < 3
            if not tiny:
                self._add(cur)
        self.area.queue_draw()
        return True

    # ----- teclado ---------------------------------------------------------

    def _on_key(self, _win, event):
        if self.text_view is not None:
            return False  # quem digita é a caixa de texto
        key = event.keyval
        ctrl = event.state & Gdk.ModifierType.CONTROL_MASK
        shift = event.state & Gdk.ModifierType.SHIFT_MASK
        name = (Gdk.keyval_name(key) or "").lower()

        if self.finishing:
            return True
        if key == Gdk.KEY_Escape:
            self.close()
        elif key in (Gdk.KEY_Return, Gdk.KEY_KP_Enter, Gdk.KEY_space) or (ctrl and name == "c"):
            self.finish()
        elif ctrl and name == "a":
            self._select_monitor()
        elif self.region is None:
            return False
        elif ctrl and name == "z" and not shift:
            self.undo()
        elif ctrl and (name == "y" or (name == "z" and shift)):
            self.redo_last()
        elif ctrl and name == "s":
            self.save_as()
        elif not ctrl and name in LETTERS:
            self.set_tool(LETTERS[name])
        else:
            return False
        return True

    # ----- desenho na tela -------------------------------------------------

    def _on_draw(self, _area, ctx):
        ctx.save()
        ctx.scale(1 / self.scale, 1 / self.scale)
        ctx.set_source_surface(self.base, 0, 0)
        ctx.paint()
        ctx.restore()

        fade = self.intro * (1 - self.outro)
        region = self.region
        hole = region or (self.hover if self.drag is None else None)
        # Só escurece um pouco; a área (ou a janela sob o mouse) fica com brilho normal.
        ctx.set_source_rgba(0, 0, 0, (0.38 if region else 0.22) * fade)
        ctx.rectangle(0, 0, self.W, self.H)
        if hole:
            ctx.rectangle(*hole)
            ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
        ctx.fill()
        ctx.set_fill_rule(cairo.FILL_RULE_WINDING)

        if region is None:
            if self.hover and self.drag is None:
                self._outline(ctx, self.hover, 0.9 * fade)
            self._draw_hint(ctx, fade)
            return True

        x, y, w, h = region
        ctx.save()
        ctx.rectangle(x, y, w, h)
        ctx.clip()
        for anno in self.annos + ([self.current] if self.current else []):
            draw_annotation(ctx, anno, self.base, self.scale)
        if self.flash > 0:  # clarão ao copiar
            ctx.set_source_rgba(1, 1, 1, 0.55 * self.flash)
            ctx.paint()
        ctx.restore()

        self._outline(ctx, region, fade)
        if (self.tool == "select" and self.drag is None
                or (self.drag and self.drag[0] != "draw")) and not self.finishing:
            for hx, hy in self._handle_points(x, y, w, h):
                ctx.rectangle(hx - 4, hy - 4, 8, 8)
                ctx.set_source_rgb(1, 1, 1)
                ctx.fill_preserve()
                ctx.set_source_rgba(*self.accent, 1)
                ctx.set_line_width(1.8)
                ctx.stroke()
        _bx, bar_y, _bw, bar_h = self.bar_geom
        above = y - 28 > bar_y + bar_h + 6 or y - 28 > self.hint_center.y + 80
        self._pill(ctx, f"{w * self.scale} × {h * self.scale}", x,
                   y - 28 if above and y > 32 else y + 6, alpha=fade)
        return True

    def _outline(self, ctx, rect, alpha):
        x, y, w, h = rect
        ctx.set_line_width(1)
        ctx.set_source_rgba(0, 0, 0, 0.45 * alpha)
        ctx.rectangle(x - 2.5, y - 2.5, w + 5, h + 5)
        ctx.stroke()
        ctx.set_line_width(2)
        ctx.set_source_rgba(*self.accent, alpha)
        ctx.rectangle(x - 1, y - 1, w + 2, h + 2)
        ctx.stroke()

    @staticmethod
    def _handle_points(x, y, w, h):
        xs, ys = (x, x + w / 2, x + w), (y, y + h / 2, y + h)
        return [(a, b) for i, a in enumerate(xs) for j, b in enumerate(ys) if (i, j) != (1, 1)]

    def _draw_hint(self, ctx, alpha):
        g = self.hint_center
        _x, y, _w, bar_h = self.bar_geom
        self._pill(ctx, "Arraste para selecionar  ·  clique numa janela  ·  "
                        "Enter ou Espaço copia a tela  ·  Esc cancela",
                   g.x + g.width / 2, y + bar_h + 14, center=True, alpha=alpha)

    def _pill(self, ctx, text, x, y, center=False, alpha=1.0):
        layout = PangoCairo.create_layout(ctx)
        layout.set_font_description(Pango.FontDescription("Sans 10"))
        layout.set_text(text, -1)
        tw, th = layout.get_pixel_size()
        pw, ph = tw + 20, th + 10
        if center:
            x -= pw / 2
        rounded_rect(ctx, x, y, pw, ph, 5)
        ctx.set_source_rgba(0.04, 0.08, 0.06, 0.9 * alpha)
        ctx.fill_preserve()
        ctx.set_source_rgba(*self.accent, 0.85 * alpha)
        ctx.set_line_width(1)
        ctx.stroke()
        ctx.set_source_rgba(1, 1, 1, alpha)
        ctx.move_to(x + 10, y + 5)
        PangoCairo.show_layout(ctx, layout)

    # ----- resultado -------------------------------------------------------

    def render_png(self):
        x, y, w, h = self.region
        s = self.scale
        surface = cairo.ImageSurface(cairo.FORMAT_RGB24, w * s, h * s)
        ctx = cairo.Context(surface)
        ctx.scale(s, s)
        ctx.translate(-x, -y)
        ctx.save()
        ctx.scale(1 / s, 1 / s)
        ctx.set_source_surface(self.base, 0, 0)
        ctx.paint()
        ctx.restore()
        for anno in self.annos:
            draw_annotation(ctx, anno, self.base, s)
        out = io.BytesIO()
        surface.write_to_png(out)
        return out.getvalue()

    def finish(self):
        if self.finishing:
            return
        self._ensure_region()
        self.commit_text()
        png = self.render_png()
        self.finishing = True
        self.drag = None

        def step(e):
            self.flash, self.outro = 1 - e, e
            self.bar.set_opacity(1 - e)

        def done():
            self.close()
            self.app.shot_done(png, ask_path=False)
        self.animate(0.2, step, done)

    def save_as(self):
        if self.finishing:
            return
        self._ensure_region()
        self.commit_text()
        png = self.render_png()
        self.close()
        self.app.shot_done(png, ask_path=True)


# ----- o que fazer com a imagem pronta ---------------------------------------

def default_dir(config):
    if config["shot_dir"]:
        return config["shot_dir"]
    pictures = GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_PICTURES) \
        or os.path.join(os.path.expanduser("~"), "Pictures")
    return os.path.join(pictures, "Capturas")


def copy_png(png):
    """Põe a imagem na área de transferência. O xclip fica em segundo plano
    segurando a cópia depois que este programa fecha (o ClipV a registra no histórico)."""
    try:
        process = subprocess.Popen(["xclip", "-selection", "clipboard", "-t", "image/png", "-i"],
                                   stdin=subprocess.PIPE, stdout=subprocess.DEVNULL,
                                   stderr=subprocess.DEVNULL)
        process.stdin.write(png)
        process.stdin.close()
    except OSError:
        print("cirqueirashot: instale o xclip para copiar a imagem", flush=True)


def deliver(app, png, ask_path=False):
    """Copia para a área de transferência e salva o arquivo."""
    copy_png(png)
    name = time.strftime("%Y-%m-%d_%H-%M-%S.png")
    path = None
    if ask_path:
        dialog = Gtk.FileChooserDialog(title="Salvar captura", action=Gtk.FileChooserAction.SAVE)
        dialog.add_buttons("Cancelar", Gtk.ResponseType.CANCEL, "Salvar", Gtk.ResponseType.OK)
        folder = default_dir(app.config)
        os.makedirs(folder, exist_ok=True)
        dialog.set_current_folder(folder)
        dialog.set_current_name(name)
        dialog.set_do_overwrite_confirmation(True)
        if dialog.run() == Gtk.ResponseType.OK:
            path = dialog.get_filename()
        dialog.destroy()
    elif app.config["shot_autosave"]:
        folder = default_dir(app.config)
        os.makedirs(folder, exist_ok=True)
        path = os.path.join(folder, name)
    if path:
        with open(path, "wb") as handle:
            handle.write(png)
    message = f"Copiada e salva em {path}" if path else "Copiada para a área de transferência"
    try:
        command = ["notify-send", "-a", "CirqueiraX Shot", "📸 Captura pronta", message]
        if path:
            command[1:1] = ["-i", path]
        subprocess.Popen(command)
    except OSError:
        pass
