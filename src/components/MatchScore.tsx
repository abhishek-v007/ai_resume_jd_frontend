"use client";

type Props = {
  score: number;
};

export default function MatchScore({ score }: Props) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const label =
    clamped >= 80 ? "Excellent match" : clamped >= 60 ? "Solid match" : "Partial match";

  return (
    <div className="match-summary">
      <div className="score-wrap">
        <svg viewBox="0 0 104 104" className="score-ring" aria-hidden="true">
          <circle cx="52" cy="52" r={radius} className="score-track" />
          <circle
            cx="52"
            cy="52"
            r={radius}
            className="score-value"
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: circumference * (1 - clamped / 100),
            }}
          />
        </svg>
        <div className="score-number">
          <strong>{clamped}</strong>
          <span>%</span>
        </div>
      </div>
      <div>
        <span>MATCH SCORE</span>
        <strong>{label}</strong>
        <p>Based on overlap with this JD</p>
      </div>
    </div>
  );
}
