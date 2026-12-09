"""Visual do CirqueiraX Shot (verde-água #00ba9c, fundo #141816, Poppins)."""

from pathlib import Path

from gi.repository import Gdk, GdkPixbuf, Gtk

BRAND = "#00ba9c"
ICONS = Path(__file__).parent / "icons"
ACCENTS = {"cirqueirax": ("cirqueiraX (verde-água)", BRAND)}
COLORS = dict(bg="#141816", card="#1b201e", hover="#232927",
              border="rgba(255,255,255,0.09)", fg="#f4f5f6", dim="#9ca3af")


def brand_markup():
    return f'cirqueira<span foreground="{BRAND}" weight="bold">X</span>'


def logo_image(size):
    scale = Gdk.Display.get_default().get_monitor(0).get_scale_factor() or 1
    pixbuf = GdkPixbuf.Pixbuf.new_from_file_at_size(
        str(ICONS / "cshot-logo.svg"), size * scale, size * scale)
    return Gtk.Image.new_from_surface(Gdk.cairo_surface_create_from_pixbuf(pixbuf, scale, None))


CSS = """
/* ===== Barra da captura de tela ===== */
#cshot-shot-bar {
  color: @cv_fg; padding: 1px 4px;
  background-color: @cv_bg;
  border: 1px solid @cv_border; border-radius: 8px;
  box-shadow: 0 10px 32px rgba(0,0,0,0.55);
}
#cshot-shot-bar label.brand { font-family: "Poppins", sans-serif; color: @cv_fg; font-size: 10.5pt; font-weight: 600; }
#cshot-shot-bar button {
  background-image: none; background-color: transparent; color: @cv_dim;
  border: 1px solid transparent; border-radius: 5px; padding: 2px 3px;
  min-height: 18px; min-width: 20px; outline-width: 0; box-shadow: none;
  transition: background-color 120ms ease, color 120ms ease;
}
#cshot-shot-bar button:hover { background-color: alpha(@cv_accent, 0.2); color: @cv_fg; }
#cshot-shot-bar button:checked { background-color: @cv_accent; color: #04201a; }
#cshot-shot-bar button:disabled { opacity: 0.32; }
#cshot-shot-bar button.swatch {
  min-width: 16px; min-height: 16px; padding: 0; border-radius: 4px;
  border: 2px solid alpha(@cv_fg, 0.25); margin: 2px 1px;
}
#cshot-shot-bar button.swatch:hover { border-color: alpha(@cv_fg, 0.7); }
#cshot-shot-bar button.swatch:checked { border-color: @cv_fg; box-shadow: 0 0 0 2px alpha(@cv_accent, 0.6); }
#cshot-shot-bar button.c0 { background-color: #ff3b30; }
#cshot-shot-bar button.c1 { background-color: #ffcc00; }
#cshot-shot-bar button.c2 { background-color: #00ba9c; }
#cshot-shot-bar button.c3 { background-color: #0a84ff; }
#cshot-shot-bar button.c4 { background-color: #ffffff; }
#cshot-shot-bar button.c5 { background-color: #111111; }
#cshot-shot-bar separator { background-color: @cv_border; min-width: 1px; margin: 3px 0; }
#cshot-shot-bar button.primary {
  color: #04201a; font-family: "Poppins", sans-serif; font-weight: 600; font-size: 10.5pt;
  padding: 3px 16px; margin: 3px 2px 3px 4px; min-height: 24px; border-radius: 6px;
  background-color: @cv_accent; background-image: none;
  box-shadow: 0 4px 18px alpha(@cv_accent, 0.45);
}
#cshot-shot-bar button.primary label, #cshot-shot-bar button.primary image { color: #04201a; }
#cshot-shot-bar button.primary:hover { background-color: shade(@cv_accent, 1.12); }

"""


class Styler:
    def __init__(self, config):
        definitions = "".join(f"@define-color cv_{k} {v};\n" for k, v in COLORS.items())
        accent = ACCENTS.get(config["accent"], ACCENTS["cirqueirax"])[1]
        css = f"{definitions}@define-color cv_accent {accent};\n{CSS}"
        provider = Gtk.CssProvider()
        provider.load_from_data(css.encode())
        Gtk.StyleContext.add_provider_for_screen(
            Gdk.Screen.get_default(), provider, Gtk.STYLE_PROVIDER_PRIORITY_USER + 1)
