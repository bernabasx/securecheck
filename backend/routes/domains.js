import { Router } from "express";
import db from "../db/index.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

function isValidHostname(hostname) {
  return /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(
    hostname
  );
}

router.get("/", (req, res) => {
  const domains = db
    .prepare("SELECT id, hostname, created_at FROM domains WHERE user_id = ? ORDER BY created_at DESC")
    .all(req.userId);
  res.json({ domains });
});

router.post("/", (req, res) => {
  let { hostname } = req.body;
  if (!hostname) {
    return res.status(400).json({ error: "Hostname is required" });
  }
  hostname = hostname.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");

  if (!isValidHostname(hostname)) {
    return res.status(400).json({ error: "Enter a valid domain, e.g. example.com" });
  }

  const result = db
    .prepare("INSERT INTO domains (user_id, hostname) VALUES (?, ?)")
    .run(req.userId, hostname);

  res.status(201).json({ id: result.lastInsertRowid, hostname });
});

router.delete("/:id", (req, res) => {
  const domain = db
    .prepare("SELECT * FROM domains WHERE id = ? AND user_id = ?")
    .get(req.params.id, req.userId);
  if (!domain) {
    return res.status(404).json({ error: "Domain not found" });
  }
  db.prepare("DELETE FROM domains WHERE id = ?").run(domain.id);
  res.status(204).end();
});

export default router;
