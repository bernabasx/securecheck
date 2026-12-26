const BASE = import.meta.env.VITE_API_URL || "/api";

function authHeaders() {
  const token = localStorage.getItem("sc_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handle(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

export const api = {
  register: (email, password) =>
    fetch(`${BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }).then(handle),

  login: (email, password) =>
    fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }).then(handle),

  listDomains: () =>
    fetch(`${BASE}/domains`, { headers: authHeaders() }).then(handle),

  addDomain: (hostname) =>
    fetch(`${BASE}/domains`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ hostname }),
    }).then(handle),

  deleteDomain: (id) =>
    fetch(`${BASE}/domains/${id}`, { method: "DELETE", headers: authHeaders() }),

  runScan: (domainId, email) =>
    fetch(`${BASE}/scans/${domainId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ email }),
    }).then(handle),

  scanHistory: (domainId) =>
    fetch(`${BASE}/scans/${domainId}`, { headers: authHeaders() }).then(handle),
};
