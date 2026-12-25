import { Router } from "express";
import db from "../db/index.js";
import { requireAuth } from "../middleware/auth.js";
import { checkHeaders } from "../services/headers.js";
import { checkSsl } from "../services/ssl.js";
import { checkBreaches } from "../services/hibp.js";

const router = Router();
router.use(requireAuth);

function getOwnedDomain(domainId, userId) {
  return db.prepare("SELECT * FROM domains WHERE id = ? AND user_id = ?").get(domainId, userId);
}

router.post("/:domainId", async (req, res) => {
  const domain = getOwnedDomain(req.params.domainId, req.userId);
  if (!domain) {
    return res.status(404).json({ error: "Domain not found" });
  }

  const { email } = req.body;

  const [headersResult, sslResult, breachResult] = await Promise.all([
    checkHeaders(domain.hostname),
    checkSsl(domain.hostname),
    email ? checkBreaches(email) : Promise.resolve(null),
  ]);

  let score = Math.round(headersResult.score * 0.5 + sslResult.score * 0.5);
  if (breachResult?.ok && breachResult.breached) {
    score = Math.max(0, score - 15);
  }

  const inserted = db
    .prepare(
      `INSERT INTO scans (domain_id, score, headers_result, ssl_result, breach_result)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      domain.id,
      score,
      JSON.stringify(headersResult),
      JSON.stringify(sslResult),
      breachResult ? JSON.stringify(breachResult) : null
    );

  res.status(201).json({
    id: inserted.lastInsertRowid,
    domainId: domain.id,
    hostname: domain.hostname,
    score,
    headers: headersResult,
    ssl: sslResult,
    breaches: breachResult,
    createdAt: new Date().toISOString(),
  });
});

router.get("/:domainId", (req, res) => {
  const domain = getOwnedDomain(req.params.domainId, req.userId);
  if (!domain) {
    return res.status(404).json({ error: "Domain not found" });
  }

  const rows = db
    .prepare("SELECT * FROM scans WHERE domain_id = ? ORDER BY created_at DESC")
    .all(domain.id);

  const scans = rows.map((r) => ({
    id: r.id,
    score: r.score,
    headers: JSON.parse(r.headers_result),
    ssl: JSON.parse(r.ssl_result),
    breaches: r.breach_result ? JSON.parse(r.breach_result) : null,
    createdAt: r.created_at,
  }));

  res.json({ hostname: domain.hostname, scans });
});

export default router;
