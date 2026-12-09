"""Temas visuais (histórico, barra de captura e configurações) e a marca cirqueiraX."""

from pathlib import Path

from gi.repository import Gdk, GdkPixbuf, Gio, Gtk

BRAND = "#00ba9c"        # verde-água da marca cirqueiraX (brand-400)
BRAND_NAME = "cirqueiraX"
ICONS = Path(__file__).parent / "icons"

THEMES = {
    "cirqueirax": ("cirqueiraX (escuro)",
                   dict(bg="#141816", card="#1b201e", hover="#232927", border="rgba(255,255,255,0.09)",
                        fg="#f4f5f6", dim="#9ca3af")),
    "escuro": ("Escuro", dict(bg="#202023", card="#2c2c31", hover="#36363c",
                              border="#3d3d44", fg="#f2f2f4", dim="#9a9aa4")),
    "claro": ("Claro", dict(bg="#f4f7f5", card="#ffffff", hover="#ecf3ef",
                            border="#dbe5df", fg="#16201b", dim="#62756b")),
    "meianoite": ("Meia-noite", dict(bg="#0d1020", card="#171b30", hover="#212743",
                                     border="#2b3254", fg="#e8ebff", dim="#8d94bd")),
    "preto": ("Preto puro", dict(bg="#000000", card="#101412", hover="#1a201d",
                                 border="#26302b", fg="#ffffff", dim="#8b9690")),
    "sistema": ("Seguir o sistema", None),
}

ACCENTS = {
    "cirqueirax": ("cirqueiraX (verde-água)", BRAND),
    "azul": ("Azul", "#4c8dff"),
    "verde": ("Verde claro", "#35b86b"),
    "turquesa": ("Turquesa", "#17a8a0"),
    "roxo": ("Roxo", "#9b6dff"),
    "rosa": ("Rosa", "#e4579b"),
    "laranja": ("Laranja", "#f08a24"),
}


def brand_markup():
    """'cirqueiraX' com o X destacado, para usar em Gtk.Label.set_markup()."""
    return f'cirqueira<span foreground="{BRAND}" weight="bold">X</span>'


def logo_image(size):
    """Logo do app como Gtk.Image nítido também em telas HiDPI."""
    scale = Gdk.Display.get_default().get_monitor(0).get_scale_factor() or 1
    pixbuf = GdkPixbuf.Pixbuf.new_from_file_at_size(
        str(ICONS / "clipv-logo.svg"), size * scale, size * scale)
    return Gtk.Image.new_from_surface(Gdk.cairo_surface_create_from_pixbuf(pixbuf, scale, None))


CSS = """
/* ===== Histórico (Super+V) ===== */
window#clipv-popup { background: transparent; }
#clipv-popup * { text-shadow: none; -gtk-icon-shadow: none; box-shadow: none; font-family: "Lato", sans-serif; }
#clipv-popup #root {
  margin: 14px; padding: 12px; color: @cv_fg;
  background-color: @cv_bg;
    border: 1px solid @cv_border; border-radius: 8px;
  box-shadow: 0 16px 44px rgba(0,0,0,0.65);
}
#clipv-popup label { color: @cv_fg; }
#clipv-popup label.title { font-family: "Poppins", sans-serif; font-weight: 600; font-size: 11.5pt; }
#clipv-popup label.dim, #clipv-popup label.meta { color: @cv_dim; font-size: 8.5pt; }
#clipv-popup label.brand { font-family: "Poppins", sans-serif; color: @cv_dim; font-size: 8.5pt; }
#clipv-popup label.paused {
  color: #04201a; background-color: @cv_accent; border-radius: 4px;
  font-size: 7.5pt; font-weight: 700; padding: 1px 7px; margin-left: 6px;
}
#clipv-popup entry {
  background-image: none; background-color: @cv_card; color: @cv_fg; caret-color: @cv_accent;
  border: 1px solid @cv_border; border-radius: 6px; padding: 6px 10px; min-height: 22px;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}
#clipv-popup entry:focus { border-color: @cv_accent; box-shadow: 0 0 0 3px alpha(@cv_accent, 0.22); }
#clipv-popup entry image { color: @cv_dim; }
#clipv-popup button {
  background-image: none; background-color: transparent; color: @cv_dim;
  border: 1px solid transparent; border-radius: 5px; padding: 4px 6px;
  min-height: 18px; min-width: 18px; outline-width: 0;
  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
}
#clipv-popup button:hover { background-color: alpha(@cv_accent, 0.18); color: @cv_accent; }
#clipv-popup button.danger:hover { background-color: rgba(255,95,86,0.16); color: #ff6b62; }
#clipv-popup button.chip {
  border-color: @cv_border; border-radius: 5px; padding: 3px 10px; font-size: 9pt;
}
#clipv-popup button.chip label { color: @cv_dim; }
#clipv-popup button.chip:hover { border-color: @cv_accent; }
#clipv-popup button.chip:checked { background-color: @cv_accent; border-color: @cv_accent; }
#clipv-popup button.chip:checked label { color: #04201a; font-weight: 700; }
#clipv-popup button.active, #clipv-popup button.active image { color: @cv_accent; }
#clipv-popup scrolledwindow, #clipv-popup viewport, #clipv-popup list {
  background-color: transparent; border: none;
}
#clipv-popup row { background-color: transparent; padding: 3px 0; outline-width: 0; }
#clipv-popup row .card {
  background-color: @cv_card; border: 1px solid @cv_border; border-radius: 8px;
  padding: 10px 7px 8px 10px;
  transition: background-color 120ms ease, border-color 120ms ease;
}
#clipv-popup row:hover .card { border-color: rgba(255,255,255,0.18); background-color: @cv_hover; }
#clipv-popup row:selected .card {
  border-color: @cv_accent; background-color: @cv_hover;
  background-image: linear-gradient(alpha(@cv_accent, 0.10), alpha(@cv_accent, 0.10));
}
#clipv-popup row .card.pinned { border-left: 3px solid @cv_accent; }
#clipv-popup .kind { background-color: alpha(@cv_accent, 0.14); border-radius: 6px; }
#clipv-popup .kind image { color: @cv_accent; }
#clipv-popup label.link { color: @cv_accent; }
#clipv-popup scrollbar { background: transparent; border: none; }
#clipv-popup scrollbar slider {
  background-color: @cv_border; min-width: 5px; border-radius: 2px;
}
#clipv-popup scrollbar slider:hover { background-color: @cv_accent; }
#clipv-popup separator { background-color: @cv_border; min-height: 1px; }

/* ===== Configurações ===== */
#clipv-settings label.brand { font-family: "Poppins", sans-serif; font-size: 10pt; }
#clipv-settings label.title { font-family: "Poppins", sans-serif; font-size: 14pt; font-weight: 600; }
#clipv-settings label.section { font-family: "Poppins", sans-serif; color: @cv_accent; font-weight: 600; font-size: 9pt; }
#clipv-settings * { font-family: "Lato", sans-serif; }
#clipv-settings switch:checked { background-color: @cv_accent; border-color: @cv_accent; }
#clipv-settings switch:checked slider { border-color: @cv_accent; }
#clipv-settings spinbutton:focus, #clipv-settings combobox:focus button {
  border-color: @cv_accent; box-shadow: 0 0 0 1px @cv_accent;
}
"""


def system_prefers_dark():
    source = Gio.SettingsSchemaSource.get_default()
    for schema_id, key in (("org.x.apps.portal", "color-scheme"),
                           ("org.cinnamon.desktop.interface", "gtk-theme"),
                           ("org.gnome.desktop.interface", "gtk-theme")):
        schema = source.lookup(schema_id, True)
        if schema and schema.has_key(key):
            value = Gio.Settings.new(schema_id).get_string(key).lower()
            if "dark" in value:
                return True
            if value == "prefer-light":
                return False
    return False


class Styler:
    def __init__(self, config):
        self.config = config
        self.provider = Gtk.CssProvider()
        Gtk.StyleContext.add_provider_for_screen(
            Gdk.Screen.get_default(), self.provider, Gtk.STYLE_PROVIDER_PRIORITY_USER + 1)
        self.apply()

    @property
    def accent_hex(self):
        return ACCENTS.get(self.config["accent"], ACCENTS["cirqueirax"])[1]

    def apply(self):
        colors = THEMES.get(self.config["theme"], THEMES["cirqueirax"])[1]
        if colors is None:
            colors = THEMES["cirqueirax" if system_prefers_dark() else "claro"][1]
        definitions = "".join(f"@define-color cv_{k} {v};\n" for k, v in colors.items())
        css = f"{definitions}@define-color cv_accent {self.accent_hex};\n{CSS}"
        self.provider.load_from_data(css.encode())
