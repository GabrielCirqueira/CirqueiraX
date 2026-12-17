const Applet = imports.ui.applet;
const PopupMenu = imports.ui.popupMenu;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const St = imports.gi.St;
const Util = imports.misc.util;

const BUS_NAME = "org.cirqueirax.ClipV";
const OBJECT_PATH = "/org/cirqueirax/ClipV";

class ClipVApplet extends Applet.IconApplet {
    constructor(orientation, panelHeight, instanceId) {
        super(orientation, panelHeight, instanceId);
        this.set_applet_icon_symbolic_name("clipv-symbolic");
        this.set_applet_tooltip("Área de transferência (Super+V)");

        this._addItem("Abrir histórico", "edit-paste", "show");
        this._addItem("Pausar / retomar captura", "media-playback-pause", "pause");
        this._addItem("Limpar lista", "edit-clear-all", "clear");
        this._addItem("Configurações do StashX", "preferences-system", "settings");
    }

    _addItem(label, icon, action) {
        let item = new PopupMenu.PopupIconMenuItem(label, icon, St.IconType.SYMBOLIC);
        item.connect("activate", () => this._send(action));
        this._applet_context_menu.addMenuItem(item);
    }

    // Fala com o serviço pelo D-Bus; se ele não estiver rodando, inicia.
    _send(action) {
        Gio.DBus.session.call(
            BUS_NAME, OBJECT_PATH, "org.gtk.Actions", "Activate",
            new GLib.Variant("(sava{sv})", [action, [], {}]),
            null, Gio.DBusCallFlags.NONE, 3000, null,
            (connection, result) => {
                try {
                    connection.call_finish(result);
                } catch (e) {
                    Util.spawn([GLib.get_home_dir() + "/.local/bin/clipv", action]);
                }
            });
    }

    on_applet_clicked() {
        this._send("toggle");
    }
}

function main(metadata, orientation, panelHeight, instanceId) {
    return new ClipVApplet(orientation, panelHeight, instanceId);
}
