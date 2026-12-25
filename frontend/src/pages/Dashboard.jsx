import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

export default function Dashboard() {
  const [domains, setDomains] = useState([]);
  const [hostname, setHostname] = useState("");
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    refresh();
  }, []);

  async function refresh() {
    try {
      const data = await api.listDomains();
      setDomains(data.domains);
    } catch (err) {
      setError(err.message);
    }
  }

  async function onAdd(e) {
    e.preventDefault();
    setError("");
    setAdding(true);
    try {
      await api.addDomain(hostname);
      setHostname("");
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  }

  async function onRemove(id) {
    await api.deleteDomain(id);
    refresh();
  }

  return (
    <div>
      <section className="panel">
        <h1>Your domains</h1>
        <p className="panel-sub">
          Add a domain you own, then run a scan to see its security headers, certificate
          health, and any known email breaches.
        </p>

        <form className="add-domain-form" onSubmit={onAdd}>
          <input
            type="text"
            placeholder="example.com"
            value={hostname}
            onChange={(e) => setHostname(e.target.value)}
            required
          />
          <button type="submit" disabled={adding}>
            {adding ? "Adding..." : "Add domain"}
          </button>
        </form>
        {error && <p className="form-error">{error}</p>}
      </section>

      <section className="domain-grid">
        {domains.length === 0 && (
          <p className="empty-state">No domains yet — add one above to run your first scan.</p>
        )}
        {domains.map((d) => (
          <Link to={`/domains/${d.id}`} key={d.id} className="domain-card">
            <span className="domain-host">{d.hostname}</span>
            <span className="domain-meta">
              added {new Date(d.created_at).toLocaleDateString()}
            </span>
            <button
              className="domain-remove"
              onClick={(e) => {
                e.preventDefault();
                onRemove(d.id);
              }}
            >
              Remove
            </button>
          </Link>
        ))}
      </section>
    </div>
  );
}
