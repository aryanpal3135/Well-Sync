import { Link } from "react-router-dom";

function WellnessScoreCard({ score }) {
  const circumference = 2 * Math.PI * 55;
  const total = score ? score.total : 0;
  const grade = score ? score.grade : "Start Logging!";
  const dashOffset =
    total === 0 ? circumference : circumference - (total / 100) * circumference;

  const strokeColors = {
    Excellent: "hsl(152,58%,40%)",
    Good: "hsl(196,62%,46%)",
    Fair: "hsl(38,88%,52%)",
    "Getting Started": "hsl(38,88%,52%)",
  };
  const strokeColor =
    total === 0 ? "var(--color-border)" : strokeColors[grade] || "hsl(152,58%,40%)";

  const breakdownItems = score
    ? [
        { label: "Nutrition", value: score.breakdown.nutrition, icon: "🍎" },
        { label: "Exercise", value: score.breakdown.exercise, icon: "🏋️" },
        { label: "Hydration", value: score.breakdown.hydration, icon: "💧" },
        { label: "Sleep", value: score.breakdown.sleep, icon: "😴" },
        { label: "Mindfulness", value: score.breakdown.mindfulness, icon: "🧘" },
      ]
    : [];

  return (
    <div className="score-card">
      <div className="score-card__header">
        <span className="score-card__title">🌟 Wellness Score</span>
        <span
          className="badge badge--muted"
          title="Educational score, not a medical measurement"
        >
          ℹ️
        </span>
      </div>

      <div className="score-ring-wrapper">
        <div className="score-ring" style={{ width: "140px", height: "140px" }}>
          <svg width="140" height="140" viewBox="0 0 140 140">
            <circle className="score-ring__bg" cx="70" cy="70" r="55" strokeWidth="10" />
            <circle
              className="score-ring__fill"
              cx="70"
              cy="70"
              r="55"
              strokeWidth="10"
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: dashOffset,
                stroke: strokeColor,
              }}
            />
          </svg>
          <div className="score-ring__text">
            <span className="score-ring__number">{total}</span>
            <span className="score-ring__label">/ 100</span>
          </div>
        </div>
        <div>
          <div
            style={{
              fontWeight: 700,
              fontSize: "var(--text-lg)",
              textAlign: "center",
            }}
          >
            {total === 0 ? "Start Logging!" : grade}
          </div>
          <div className="text-xs text-muted text-center mt-1">
            Educational score only — not medical
          </div>
        </div>
      </div>

      <div>
        {breakdownItems.map((item) => {
          const barBg =
            item.value >= 70
              ? "var(--color-primary)"
              : item.value >= 40
              ? "var(--color-warning)"
              : item.value > 0
              ? "var(--color-danger)"
              : "var(--color-border)";
          return (
            <div key={item.label} className="score-breakdown-item">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm">
                  {item.icon} {item.label}
                </span>
                <span className="font-mono text-sm">{Math.round(item.value)}%</span>
              </div>
              <div className="progress-bar progress-bar--sm">
                <div
                  className="progress-bar__fill"
                  style={{ width: `${item.value}%`, background: barBg }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      <Link
        to="/progress"
        className="btn btn--outline-primary btn--full btn--sm mt-4"
      >
        📈 View Progress Charts
      </Link>
    </div>
  );
}

export default WellnessScoreCard;
