"""Janela de configurações."""

import subprocess

from gi.repository import Gtk

from .themes import ACCENTS, THEMES, brand_markup, logo_image


class Settings(Gtk.Window):
    def __init__(self, app):
        super().__init__(title="StashX — Configurações", application=app)
        self.app = app
        self.config = app.config
        self.set_default_size(460, -1)
        self.set_resizable(False)
        self.set_position(Gtk.WindowPosition.CENTER)
        self.set_icon_name("clipv")
        self.set_name("clipv-settings")

        box = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=6, border_width=18)
        self.add(box)

        head = Gtk.Box(spacing=12)
        head.pack_start(logo_image(46), False, False, 0)
        names = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, valign=Gtk.Align.CENTER)
        title = Gtk.Label(label="StashX", xalign=0)
        title.get_style_context().add_class("title")
        brand = Gtk.Label(xalign=0)
        brand.set_markup(f"{brand_markup()}  ·  histórico da área de transferência")
        brand.get_style_context().add_class("brand")
        names.pack_start(title, False, False, 0)
        names.pack_start(brand, False, False, 0)
        head.pack_start(names, False, False, 0)
        box.pack_start(head, False, False, 4)

        self._section(box, "Aparência")
        self._combo(box, "Tema", "theme", {k: v[0] for k, v in THEMES.items()})
        self._combo(box, "Cor de destaque", "accent", {k: v[0] for k, v in ACCENTS.items()})
        self._spin(box, "Largura da janela", "width", 360, 700, 10)
        self._spin(box, "Altura da janela", "height", 320, 900, 10)

        self._section(box, "Lista")
        self._spin(box, "Máximo de itens na lista", "max_items", 5, 500, 5)
        self._switch(box, "Mostrar imagens na lista", "show_images")

        self._section(box, "Comportamento")
        self._switch(box, "Guardar imagens copiadas", "save_images")
        self._switch(box, "Colar automaticamente ao escolher", "auto_paste")
        self._switch(box, "Ignorar senhas de gerenciadores", "ignore_passwords")
        self._switch(box, "Ícone na bandeja (fora do Cinnamon)", "tray_icon")
        self._switch(box, "Pausar captura", "paused")

        self._section(box, "Histórico guardado")
        self.stats = Gtk.Label(xalign=0)
        self.stats.set_line_wrap(True)
        box.pack_start(self.stats, False, False, 0)
        buttons = Gtk.Box(spacing=6, homogeneous=True)
        for label, callback in (("Abrir pasta", self._open_folder),
                                ("Exportar…", self._export),
                                ("Apagar tudo…", self._wipe)):
            button = Gtk.Button(label=label)
            button.connect("clicked", callback)
            if label.startswith("Apagar"):
                button.get_style_context().add_class("destructive-action")
            buttons.pack_start(button, True, True, 0)
        box.pack_start(buttons, False, False, 4)

        self._update_stats()
        self.show_all()

    def _section(self, box, title):
        label = Gtk.Label(label=title.upper(), xalign=0, margin_top=12)
        label.get_style_context().add_class("section")
        box.pack_start(label, False, False, 0)

    def _row(self, box, text, widget):
        row = Gtk.Box(spacing=12)
        row.pack_start(Gtk.Label(label=text, xalign=0), True, True, 0)
        widget.set_valign(Gtk.Align.CENTER)
        row.pack_end(widget, False, False, 0)
        box.pack_start(row, False, False, 0)

    def _switch(self, box, text, key):
        switch = Gtk.Switch(active=self.config[key])
        switch.connect("notify::active",
                       lambda w, _p: self.config.__setitem__(key, w.get_active()))
        self._row(box, text, switch)

    def _spin(self, box, text, key, low, high, step):
        spin = Gtk.SpinButton.new_with_range(low, high, step)
        spin.set_value(self.config[key])
        spin.connect("value-changed",
                     lambda w: self.config.__setitem__(key, w.get_value_as_int()))
        self._row(box, text, spin)

    def _combo(self, box, text, key, options):
        combo = Gtk.ComboBoxText()
        for value, label in options.items():
            combo.append(value, label)
        combo.set_active_id(self.config[key])
        combo.connect("changed",
                      lambda w: self.config.__setitem__(key, w.get_active_id()))
        self._row(box, text, combo)

    def _update_stats(self):
        stats = self.app.store.stats()
        self.stats.set_text(
            f"{stats['items']} itens únicos ({stats['images']} imagens), "
            f"{stats['copies']} cópias registradas, "
            f"{stats['bytes'] / 1024 / 1024:.1f} MB em disco.")

    def _open_folder(self, _button):
        subprocess.Popen(["xdg-open", str(self.app.store.base)])

    def _export(self, _button):
        dialog = Gtk.FileChooserDialog(title="Exportar histórico", transient_for=self,
                                       action=Gtk.FileChooserAction.SAVE)
        dialog.add_buttons("Cancelar", Gtk.ResponseType.CANCEL, "Salvar", Gtk.ResponseType.OK)
        dialog.set_current_name("clipv-historico.json")
        dialog.set_do_overwrite_confirmation(True)
        if dialog.run() == Gtk.ResponseType.OK:
            self.app.store.export_json(dialog.get_filename())
        dialog.destroy()

    def _wipe(self, _button):
        dialog = Gtk.MessageDialog(transient_for=self, modal=True,
                                   message_type=Gtk.MessageType.WARNING,
                                   text="Apagar TODO o histórico para sempre?")
        dialog.format_secondary_text(
            "Inclui itens fixados, arquivados e imagens. Não dá para desfazer.")
        dialog.add_buttons("Cancelar", Gtk.ResponseType.CANCEL,
                           "Apagar tudo", Gtk.ResponseType.OK)
        if dialog.run() == Gtk.ResponseType.OK:
            self.app.store.wipe()
            self._update_stats()
        dialog.destroy()
