"use client";

type Props = {
  score: number;
};

export default function MatchScore({ score }: Props) {
  const clamped = Math.max(0, Math.min(100, score));
  const label =
    clamped >= 80 ? "Strong match" : clamped >= 60 ? "Solid match" : "Partial match";

  return (
    <div className="score animate-score" style={{ ["--score" as string]: `${clamped}%` }}>
      <div className="score-ring" aria-hidden="true">
        <svg viewBox="0 0 36 36">
          <path
            className="score-bg"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
          <path
            className="score-fg"
            strokeDasharray={`${clamped}, 100`}
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
        </svg>
        <span className="score-num">{clamped}%</span>
      </div>
      <div>
        <p className="score-title">JD match score</p>
        <p className="score-label">{label}</p>
      </div>
    </div>
  );
}
