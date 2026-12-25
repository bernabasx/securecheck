import fetch from "node-fetch";

const CHECKED_HEADERS = [
  {
    key: "strict-transport-security",
    label: "Strict-Transport-Security",
    weight: 25,
    advice: "Add HSTS so browsers always use HTTPS for this domain, never falling back to plain HTTP.",
  },
  {
    key: "content-security-policy",
    label: "Content-Security-Policy",
    weight: 25,
    advice: "Add a CSP to restrict which scripts, styles, and origins the page is allowed to load.",
  },
  {
    key: "x-frame-options",
    label: "X-Frame-Options",
    weight: 15,
    advice: "Add X-Frame-Options (or frame-ancestors in a CSP) to prevent clickjacking via iframes.",
  },
  {
    key: "x-content-type-options",
    label: "X-Content-Type-Options",
    weight: 15,
    advice: "Add 'X-Content-Type-Options: nosniff' to stop browsers guessing content types.",
  },
  {
    key: "referrer-policy",
    label: "Referrer-Policy",
    weight: 10,
    advice: "Add a Referrer-Policy to control how much URL data leaks to other sites via referrers.",
  },
  {
    key: "permissions-policy",
    label: "Permissions-Policy",
    weight: 10,
    advice: "Add a Permissions-Policy to restrict access to browser features like camera or mic.",
  },
];

export async function checkHeaders(hostname) {
  const url = `https://${hostname}`;
  let response;
  try {
    response = await fetch(url, { redirect: "follow", timeout: 10000 });
  } catch (err) {
    return {
      ok: false,
      error: `Could not reach ${url}: ${err.message}`,
      score: 0,
      findings: [],
    };
  }

  const findings = CHECKED_HEADERS.map((h) => {
    const present = response.headers.has(h.key);
    return {
      header: h.label,
      present,
      advice: present ? null : h.advice,
      weight: h.weight,
    };
  });

  const score = findings.reduce((sum, f) => sum + (f.present ? f.weight : 0), 0);

  return { ok: true, status: response.status, score, findings };
}
