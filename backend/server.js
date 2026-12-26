import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import domainRoutes from "./routes/domains.js";
import scanRoutes from "./routes/scans.js";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set. Copy .env.example to .env and set one before starting.");
  process.exit(1);
}

const app = express();

// FRONTEND_URL restricts which site can call this API in production.
// Left unset, it allows any origin — fine for local development.
const allowedOrigin = process.env.FRONTEND_URL || "*";
app.use(cors({ origin: allowedOrigin }));

app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/domains", domainRoutes);
app.use("/api/scans", scanRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`SecureCheck API listening on http://localhost:${PORT}`));
