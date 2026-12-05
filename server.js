const express = require("express");
const path = require("path");
const Database = require("better-sqlite3");

const app = express();
const PORT = process.env.PORT || 3000;
const db = new Database(path.join(__dirname, "tickets.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    requester TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'Normal',
    status TEXT NOT NULL DEFAULT 'Open',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/tickets", (req, res) => {
  const tickets = db.prepare("SELECT * FROM tickets ORDER BY id DESC").all();
  res.json(tickets);
});

app.post("/api/tickets", (req, res) => {
  const { requester, email, subject, description, priority } = req.body || {};
  if (![requester, email, subject, description].every(v => typeof v === "string" && v.trim())) {
    return res.status(400).json({ error: "Please complete all required fields." });
  }
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  const allowedPriorities = ["Low", "Normal", "High"];
  const safePriority = allowedPriorities.includes(priority) ? priority : "Normal";
  const result = db.prepare(`
    INSERT INTO tickets (requester, email, subject, description, priority)
    VALUES (?, ?, ?, ?, ?)
  `).run(requester.trim(), email.trim(), subject.trim(), description.trim(), safePriority);
  const ticket = db.prepare("SELECT * FROM tickets WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(ticket);
});

app.patch("/api/tickets/:id", (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  if (!Number.isInteger(id) || !["Open", "In Progress", "Resolved"].includes(status)) {
    return res.status(400).json({ error: "Invalid ticket ID or status." });
  }
  const result = db.prepare("UPDATE tickets SET status = ? WHERE id = ?").run(status, id);
  if (!result.changes) return res.status(404).json({ error: "Ticket not found." });
  res.json(db.prepare("SELECT * FROM tickets WHERE id = ?").get(id));
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`IT Support Portal running on http://localhost:${PORT}`);
});
