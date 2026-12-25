import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api.js";
import ScoreGauge from "../components/ScoreGauge.jsx";

export default function DomainDetail() {
  const { id } = useParams();
  const [hostname, setHostname] = useState("");
  const [scans, setScans] = useState([]);
  const [email, setEmail] = useState("");
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    refresh();
  }, [id]);

  async function refresh() {
    try {
      const data = await api.scanHistory(id);
      setHostname(data.hostname);
      setScans(data.scans);
    } catch (err) {
      setError(err.message);
    }
  }

  async function onScan() {
    setError("");
    setScanning(true);
    try {
      await api.runScan(id, email || undefined);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setScanning(false);
    }
  }

  const latest = scans[0];

  return (
    <div>
      <Link to="/" className="back-link">
        ← All domains
      </Link>
      <h1>{hostname}</h1>

      <section className="panel scan-controls">
        <input
          type="email"
          placeholder="optional: email to check for breaches"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button onClick={onScan} disabled={scanning}>
          {scanning ? "Scanning..." : "Run scan"}
        </button>
        {error && <p className="form-error">{error}</p>}
      </section>

      {latest && (
        <section className="panel latest-scan">
          <ScoreGauge score={latest.score} />

          <div className="result-columns">
            <div className="result-block">
              <h2>Security headers</h2>
              {latest.headers.ok ? (
                <ul className="finding-list">
                  {latest.headers.findings.map((f) => (
                    <li key={f.header} className={f.present ? "finding-pass" : "finding-fail"}>
                      <span>{f.header}</span>
                      <span>{f.present ? "present" : "missing"}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="form-error">{latest.headers.error}</p>
              )}
            </div>

            <div className="result-block">
              <h2>TLS certificate</h2>
              {latest.ssl.ok ? (
                <ul className="finding-list">
                  <li>
                    <span>Protocol</span>
                    <span>{latest.ssl.protocol}</span>
                  </li>
                  <li>
                    <span>Issuer</span>
                    <span>{latest.ssl.issuer}</span>
                  </li>
                  <li>
                    <span>Expires</span>
                    <span>{new Date(latest.ssl.validTo).toLocaleDateString()}</span>
                  </li>
                  <li>
                    <span>Days remaining</span>
                    <span>{latest.ssl.daysRemaining}</span>
                  </li>
                </ul>
              ) : (
                <p className="form-error">{latest.ssl.error}</p>
              )}
            </div>

            <div className="result-block">
              <h2>Breach check</h2>
              {!latest.breaches && <p className="empty-state">No email supplied for this scan.</p>}
              {latest.breaches && !latest.breaches.configured && (
                <p className="empty-state">{latest.breaches.message}</p>
              )}
              {latest.breaches?.configured && latest.breaches.ok && !latest.breaches.breached && (
                <p className="finding-pass-text">No known breaches found.</p>
              )}
              {latest.breaches?.configured && latest.breaches.ok && latest.breaches.breached && (
                <ul className="finding-list">
                  {latest.breaches.breaches.map((b) => (
                    <li key={b.name} className="finding-fail">
                      <span>{b.name}</span>
                      <span>{b.breachDate}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="panel history">
        <h2>Scan history</h2>
        {scans.length === 0 && <p className="empty-state">No scans yet.</p>}
        <ul className="history-list">
          {scans.map((s) => (
            <li key={s.id}>
              <span className="history-score">{s.score}</span>
              <span>{new Date(s.createdAt).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
