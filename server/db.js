import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "data");
fs.mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(path.join(dir, "birou.db"));
db.exec(`
  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    requester TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('open', 'waiting', 'closed'))
  );
  CREATE TABLE IF NOT EXISTS replies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id INTEGER NOT NULL REFERENCES tickets(id),
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);
const count = db.prepare("SELECT COUNT(*) AS n FROM tickets").get();
if (count.n === 0) {
  const info = db
    .prepare("INSERT INTO tickets (title, requester, status) VALUES (?, ?, 'open')")
    .run("Factura nu se descarcă", "Elena Radu");
  db.prepare("INSERT INTO replies (ticket_id, body) VALUES (?, ?)").run(
    info.lastInsertRowid,
    "Am reprodus eroarea pe pagina de facturi.",
  );
}

export function getDb() {
  return db;
}
