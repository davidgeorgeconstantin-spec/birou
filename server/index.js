import express from "express";
import cors from "cors";
import { getDb } from "./db.js";
import { canTransition, STATUSES, validateTicket } from "./rules.js";

const app = express();
app.use(cors({ origin: "http://localhost:5174" }));
app.use(express.json());

app.get("/api/tickets", (_req, res) => {
  const tickets = getDb()
    .prepare(
      `SELECT t.id, t.title, t.requester, t.status,
              (SELECT COUNT(*) FROM replies r WHERE r.ticket_id = t.id) AS replies
       FROM tickets t ORDER BY t.id DESC`,
    )
    .all();
  res.json(tickets);
});

app.get("/api/tickets/:id", (req, res) => {
  const id = Number(req.params.id);
  const ticket = getDb()
    .prepare("SELECT id, title, requester, status FROM tickets WHERE id = ?")
    .get(id);
  if (!ticket) return res.status(404).json({ error: "Tichetul nu există." });
  const replies = getDb()
    .prepare("SELECT id, body, created_at FROM replies WHERE ticket_id = ? ORDER BY id")
    .all(id);
  return res.json({ ...ticket, replies });
});

app.post("/api/tickets", (req, res) => {
  const error = validateTicket(req.body ?? {});
  if (error) return res.status(400).json({ error });
  const info = getDb()
    .prepare("INSERT INTO tickets (title, requester, status) VALUES (?, ?, 'open')")
    .run(String(req.body.title).trim().slice(0, 140), String(req.body.requester).trim().slice(0, 80));
  return res.status(201).json(getDb().prepare("SELECT * FROM tickets WHERE id = ?").get(info.lastInsertRowid));
});

app.patch("/api/tickets/:id", (req, res) => {
  const id = Number(req.params.id);
  const next = req.body?.status;
  if (!STATUSES.includes(next)) return res.status(400).json({ error: "Status invalid." });
  const current = getDb().prepare("SELECT status FROM tickets WHERE id = ?").get(id);
  if (!current) return res.status(404).json({ error: "Tichetul nu există." });
  if (!canTransition(current.status, next)) {
    return res.status(409).json({ error: `Nu poți trece din ${current.status} în ${next}.` });
  }
  getDb().prepare("UPDATE tickets SET status = ? WHERE id = ?").run(next, id);
  return res.json({ ok: true });
});

app.post("/api/tickets/:id/replies", (req, res) => {
  const id = Number(req.params.id);
  const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
  if (body.length < 2) return res.status(400).json({ error: "Răspunsul este prea scurt." });
  const ticket = getDb().prepare("SELECT id FROM tickets WHERE id = ?").get(id);
  if (!ticket) return res.status(404).json({ error: "Tichetul nu există." });
  const info = getDb()
    .prepare("INSERT INTO replies (ticket_id, body) VALUES (?, ?)")
    .run(id, body.slice(0, 1000));
  return res.status(201).json(getDb().prepare("SELECT id, body, created_at FROM replies WHERE id = ?").get(info.lastInsertRowid));
});

app.listen(4010, () => {
  console.log("API Birou pe http://localhost:4010");
});
