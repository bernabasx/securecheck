import fetch from "node-fetch";

export async function checkBreaches(email) {
  const apiKey = process.env.HIBP_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      configured: false,
      message: "HIBP_API_KEY is not set — breach checking is disabled.",
    };
  }

  const url = `https://haveibeenpwned.com/api/v3/breachedaccount/${encodeURIComponent(email)}`;

  try {
    const response = await fetch(url, {
      headers: {
        "hibp-api-key": apiKey,
        "user-agent": "SecureCheck-Dashboard",
      },
    });

    if (response.status === 404) {
      return { ok: true, configured: true, breached: false, breaches: [] };
    }
    if (!response.ok) {
      return { ok: false, configured: true, message: `HIBP returned status ${response.status}` };
    }

    const breaches = await response.json();
    return {
      ok: true,
      configured: true,
      breached: true,
      breaches: breaches.map((b) => ({ name: b.Name, breachDate: b.BreachDate })),
    };
  } catch (err) {
    return { ok: false, configured: true, message: err.message };
  }
}
