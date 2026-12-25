import tls from "tls";

export function checkSsl(hostname) {
  return new Promise((resolve) => {
    const socket = tls.connect(
      {
        host: hostname,
        port: 443,
        servername: hostname,
        timeout: 10000,
      },
      () => {
        const cert = socket.getPeerCertificate();
        const protocol = socket.getProtocol();

        if (!cert || Object.keys(cert).length === 0) {
          socket.end();
          return resolve({ ok: false, error: "No certificate returned", score: 0 });
        }

        const validTo = new Date(cert.valid_to);
        const daysRemaining = Math.round((validTo - Date.now()) / (1000 * 60 * 60 * 24));
        const modernProtocol = protocol === "TLSv1.3" || protocol === "TLSv1.2";

        let score = 0;
        if (daysRemaining > 0) score += 50;
        if (daysRemaining > 14) score += 20;
        if (modernProtocol) score += 30;

        socket.end();
        resolve({
          ok: true,
          score,
          protocol,
          issuer: cert.issuer?.O || cert.issuer?.CN || "Unknown",
          validTo: cert.valid_to,
          daysRemaining,
          modernProtocol,
        });
      }
    );

    socket.on("error", (err) => {
      resolve({ ok: false, error: err.message, score: 0 });
    });

    socket.on("timeout", () => {
      socket.destroy();
      resolve({ ok: false, error: "Connection timed out", score: 0 });
    });
  });
}
