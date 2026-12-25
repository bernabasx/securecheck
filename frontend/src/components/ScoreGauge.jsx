export default function ScoreGauge({ score }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  let tier = "low";
  if (score >= 80) tier = "high";
  else if (score >= 50) tier = "mid";

  return (
    <div className={`gauge gauge-${tier}`}>
      <svg viewBox="0 0 100 100" width="100" height="100">
        <circle cx="50" cy="50" r={radius} className="gauge-track" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          className="gauge-fill"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="gauge-label">
        <span className="gauge-number">{score}</span>
        <span className="gauge-unit">/100</span>
      </div>
    </div>
  );
}
