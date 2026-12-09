"""Histórico permanente em SQLite. Imagens ficam como arquivos PNG ao lado."""

import hashlib
import json
import os
import re
import sqlite3
import time
import unicodedata

from .config import DATA_DIR

SCHEMA = """
CREATE TABLE IF NOT EXISTS items (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    kind       TEXT NOT NULL,             -- text | link | color | image | files
    hash       TEXT NOT NULL UNIQUE,
    text       TEXT NOT NULL DEFAULT '',  -- texto, ou URIs (uma por linha)
    html       TEXT,
    image      TEXT,                      -- nome do arquivo em images/
    width      INTEGER,
    height     INTEGER,
    search     TEXT NOT NULL DEFAULT '',
    created_at REAL NOT NULL,
    used_at    REAL NOT NULL,
    copies     INTEGER NOT NULL DEFAULT 1,
    pinned     INTEGER NOT NULL DEFAULT 0,
    hidden     INTEGER NOT NULL DEFAULT 0 -- fora da lista, mas guardado
);
CREATE INDEX IF NOT EXISTS items_list ON items (hidden, pinned, used_at DESC);
CREATE TABLE IF NOT EXISTS events (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id   INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    copied_at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS events_item ON events (item_id);
"""

URL_RE = re.compile(r"^(https?|ftp)://\S+$|^www\.\S+\.\S+$", re.IGNORECASE)
COLOR_RE = re.compile(r"^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$|^rgba?\([\d\s.,%]+\)$",
                      re.IGNORECASE)

FILTERS = {
    "all": "",
    "text": "kind IN ('text', 'color')",
    "image": "kind = 'image'",
    "link": "kind = 'link'",
    "files": "kind = 'files'",
    "pinned": "pinned = 1",
}


def normalize(value):
    """Minúsculas e sem acentos, para a busca."""
    decomposed = unicodedata.normalize("NFKD", value.casefold())
    return "".join(c for c in decomposed if not unicodedata.combining(c))


def classify(text):
    stripped = text.strip()
    if len(stripped) < 2048 and URL_RE.match(stripped):
        return "link"
    if len(stripped) < 40 and COLOR_RE.match(stripped):
        return "color"
    return "text"


class Store:
    def __init__(self, base=DATA_DIR):
        self.base = base
        self.images = base / "images"
        self.thumbs = base / "thumbs"
        os.umask(0o077)  # o histórico é privado: só o próprio usuário lê
        for folder in (self.base, self.images, self.thumbs):
            folder.mkdir(parents=True, exist_ok=True)
        os.chmod(self.base, 0o700)
        self.db = sqlite3.connect(self.base / "history.db")
        self.db.row_factory = sqlite3.Row
        self.db.execute("PRAGMA journal_mode=WAL")
        self.db.execute("PRAGMA foreign_keys=ON")
        self.db.execute("PRAGMA secure_delete=ON")
        self.db.executescript(SCHEMA)

    # ----- gravação --------------------------------------------------------

    def _upsert(self, digest, **fields):
        now = time.time()
        with self.db:
            row = self.db.execute("SELECT id FROM items WHERE hash = ?", (digest,)).fetchone()
            if row:
                item_id = row["id"]
                self.db.execute(
                    "UPDATE items SET used_at = ?, copies = copies + 1, hidden = 0,"
                    " html = COALESCE(?, html) WHERE id = ?",
                    (now, fields.get("html"), item_id))
            else:
                fields.update(hash=digest, created_at=now, used_at=now)
                columns = ", ".join(fields)
                marks = ", ".join("?" * len(fields))
                item_id = self.db.execute(
                    f"INSERT INTO items ({columns}) VALUES ({marks})",
                    tuple(fields.values())).lastrowid
            self.db.execute("INSERT INTO events (item_id, copied_at) VALUES (?, ?)",
                            (item_id, now))
        return item_id

    def add_text(self, text, html=None):
        digest = hashlib.sha256(b"text\0" + text.encode("utf-8", "replace")).hexdigest()
        return self._upsert(digest, kind=classify(text), text=text, html=html,
                            search=normalize(text[:200_000]))

    def add_files(self, uris, names):
        joined = "\n".join(uris)
        digest = hashlib.sha256(b"files\0" + joined.encode()).hexdigest()
        return self._upsert(digest, kind="files", text=joined,
                            search=normalize("\n".join(names)))

    def add_image(self, png, width, height, thumbnail_png):
        digest = hashlib.sha256(b"image\0" + png).hexdigest()
        name = digest + ".png"
        (self.images / name).write_bytes(png)
        (self.thumbs / name).write_bytes(thumbnail_png)
        return self._upsert(digest, kind="image", image=name, width=width, height=height,
                            search=normalize(f"imagem image {width}x{height}"))

    # ----- leitura ---------------------------------------------------------

    def get(self, item_id):
        return self.db.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()

    def list(self, kind="all", query="", limit=50, images=True):
        """Fixados primeiro. A busca vasculha o histórico inteiro, até o arquivado."""
        where, params = [], []
        if FILTERS.get(kind):
            where.append(FILTERS[kind])
        if not images:
            where.append("kind != 'image'")
        query = normalize(query.strip())
        if query:
            for word in query.split():
                where.append("instr(search, ?) > 0")
                params.append(word)
        else:
            where.append("hidden = 0")
        clause = " AND ".join(where) or "1"
        # Só um pedaço do texto: a lista não precisa carregar conteúdos enormes.
        sql = ("SELECT id, kind, substr(text, 1, 600) AS text, length(text) AS length,"
               " image, width, height, used_at, copies, pinned, hidden FROM items"
               f" WHERE {clause} AND pinned = ? ORDER BY used_at DESC, id DESC LIMIT ?")
        pinned = self.db.execute(sql, (*params, 1, -1)).fetchall()
        others = self.db.execute(sql, (*params, 0, limit)).fetchall()
        return pinned + others

    def stats(self):
        row = self.db.execute(
            "SELECT count(*) AS items, count(image) AS images,"
            " (SELECT count(*) FROM events) AS copies FROM items").fetchone()
        size = sum(f.stat().st_size for f in self.base.rglob("*") if f.is_file())
        return {"items": row["items"], "images": row["images"],
                "copies": row["copies"], "bytes": size}

    # ----- ações -----------------------------------------------------------

    def touch(self, item_id):
        with self.db:
            self.db.execute("UPDATE items SET used_at = ?, hidden = 0 WHERE id = ?",
                            (time.time(), item_id))

    def set_pinned(self, item_id, pinned):
        with self.db:
            self.db.execute("UPDATE items SET pinned = ?, hidden = 0 WHERE id = ?",
                            (int(pinned), item_id))

    def delete(self, item_id):
        """Apaga de verdade (útil para senhas copiadas sem querer)."""
        item = self.get(item_id)
        if not item:
            return
        with self.db:
            self.db.execute("DELETE FROM items WHERE id = ?", (item_id,))
        if item["image"]:
            for folder in (self.images, self.thumbs):
                (folder / item["image"]).unlink(missing_ok=True)

    def clear_list(self):
        """Esvazia a lista sem apagar nada: os itens continuam pesquisáveis."""
        with self.db:
            self.db.execute("UPDATE items SET hidden = 1 WHERE pinned = 0")

    def wipe(self):
        with self.db:
            self.db.execute("DELETE FROM events")
            self.db.execute("DELETE FROM items")
        for folder in (self.images, self.thumbs):
            for file in folder.iterdir():
                file.unlink(missing_ok=True)
        self.db.execute("VACUUM")
        self.db.execute("PRAGMA wal_checkpoint(TRUNCATE)")

    def export_json(self, path):
        rows = self.db.execute("SELECT * FROM items ORDER BY created_at").fetchall()
        data = []
        for row in rows:
            entry = {k: row[k] for k in ("kind", "text", "created_at", "used_at", "copies")}
            entry["pinned"] = bool(row["pinned"])
            if row["image"]:
                entry["image"] = str(self.images / row["image"])
            data.append(entry)
        with open(path, "w", encoding="utf-8") as handle:
            json.dump(data, handle, ensure_ascii=False, indent=2)
