# SecureCheck

🔗 **Live demo**: https://YOUR-VERCEL-URL.vercel.app
(Backend runs on Render's free tier — the first request after inactivity can take 30-60 seconds to wake up.)

A full-stack security posture dashboard. Add a domain you own, run a scan,
and get a readout of its HTTP security headers, TLS certificate health, and
(optionally) whether an associated email has shown up in known data
breaches — plus a history so you can see whether your score improves after
you fix something.

Built as a portfolio project connecting web development with security
fundamentals: authenticated users, a relational data model, external API
integration, and real (not simulated) checks against live infrastructure.

![SecureCheck scan results](assets/dashboard-screenshot.png)

## Why these three checks

| Check | What it tells you | How it's done |
|---|---|---|
| Security headers | Whether the site sends headers like HSTS, CSP, X-Frame-Options | A plain HTTPS request, headers parsed in `backend/services/headers.js` |
| TLS certificate | Certificate validity, issuer, expiry, and protocol version | A raw TLS handshake in `backend/services/ssl.js` |
| Breach check | Whether an email has appeared in known public breaches | [HaveIBeenPwned API](https://haveibeenpwned.com/API/Key) (requires your own API key) |

## Stack

- **Backend**: Node.js, Express, SQLite (via `better-sqlite3`), JWT auth
- **Frontend**: React + Vite, React Router
- No external frontend UI library — styling is hand-written CSS
- **Deployed on**: Render (backend) + Vercel (frontend)

## Running it locally

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env: set JWT_SECRET to a random string (e.g. `openssl rand -hex 32`)
# HIBP_API_KEY is optional — without it, breach checking is simply disabled
npm run dev
```

The API runs on `http://localhost:4000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173` and proxies `/api` requests to the
backend.

### 3. Use it

1. Register an account
2. Add a domain you own (e.g. your personal site or a test domain)
3. Click into the domain and run a scan
4. Run it again after making changes to see the score move

## Deployment notes

This is deployed on free-tier hosting as a portfolio demo, with two
tradeoffs worth knowing about:

- **Data isn't persistent.** The live backend uses SQLite on Render's free
  tier, which has an ephemeral filesystem — every redeploy wipes the
  database. This is an intentional simplicity tradeoff for a demo project;
  a production version would use a managed database (e.g. PostgreSQL) or a
  persistent disk instead.
- **Cold starts.** Render's free tier spins down after inactivity, so the
  first request after a quiet period can take 30-60 seconds to respond.

## Responsible use

This project only ever scans domains the signed-in user explicitly adds —
it never scans arbitrary third-party infrastructure, and it performs no
active exploitation, port scanning, or intrusive testing. The checks
(headers, TLS, breach lookup) are the same kind of information any browser
or public tool would show you about a site you already control.

## Project structure

securecheck/
├── backend/
│ ├── db/ SQLite setup + schema
│ ├── middleware/ JWT auth middleware
│ ├── routes/ auth, domains, scans
│ ├── services/ headers.js, ssl.js, hibp.js — the actual checks
│ └── server.js
└── frontend/
    └── src/
        ├── pages/ Login, Register, Dashboard, DomainDetail
        ├── components/ Nav, ScoreGauge
        ├── api.js fetch wrapper
        └── styles.css


## Possible extensions

- Migrate to a persistent database (PostgreSQL) so accounts survive redeploys
- Scheduled re-scans (cron + email alert when a score drops)
- DNS/WHOIS checks (domain age, registrar, open ports via a public API)
- Export a scan report as PDF
- Team accounts / shared domain lists

## License

MIT — see `LICENSE`.
