function RecommendationCard({ item, kind }) {
  if (kind === "food") {
    return (
      <div className="food-card">
        <div className="food-card__header">
          <div className="food-card__name">{item.name}</div>
          <span className="badge badge--muted">{item.calories} kcal</span>
        </div>
        <div
          style={{
            fontSize: "var(--text-sm)",
            color: "var(--color-text-secondary)",
            marginBottom: "var(--space-2)",
          }}
        >
          {item.description}
        </div>
        <div className="food-card__macros">
          <div className="food-macro">
            🥩 <strong>{item.protein}g</strong> protein
          </div>
          <div className="food-macro">
            🍞 <strong>{item.carbs}g</strong> carbs
          </div>
          <div className="food-macro">
            🧈 <strong>{item.fat}g</strong> fat
          </div>
        </div>
        <div
          style={{
            fontSize: "var(--text-xs)",
            color: "var(--color-text-muted)",
            marginTop: "var(--space-2)",
          }}
        >
          📦 {item.portion}
        </div>
        {item._reason && <div className="rec-item__reason">{item._reason}</div>}
        {item.allergens && item.allergens.length > 0 && (
          <div
            style={{
              fontSize: "10px",
              color: "var(--color-warning)",
              marginTop: "4px",
            }}
          >
            ⚠ Contains: {item.allergens.join(", ")}
          </div>
        )}
      </div>
    );
  }

  if (kind === "exercise") {
    const intensityColor = {
      low: "badge--primary",
      moderate: "badge--warning",
      high: "badge--danger",
    };
    const typeIcons = {
      cardio: "🏃",
      strength: "💪",
      flexibility: "🧘",
      sport: "⚽",
      yoga: "🧘",
    };

    return (
      <div className="exercise-card">
        <div className="exercise-card__header">
          <div className="exercise-card__name">
            {typeIcons[item.type] || "🏃"} {item.name}
          </div>
          <span className={`badge ${intensityColor[item.intensity] || "badge--muted"}`}>
            {item.intensity}
          </span>
        </div>
        <div className="exercise-card__meta">
          <span className="badge badge--muted">⏱ {item.duration} min</span>
          <span className="badge badge--muted">📅 {item.frequency}</span>
          <span className="badge badge--muted">🔥 ~{item.caloriesBurned} kcal</span>
          <span className="badge badge--muted">{item.equipment}</span>
        </div>
        <div className="exercise-card__desc">{item.description}</div>
        <div className="exercise-card__instructions">📋 {item.instructions}</div>
        {item._reason && <div className="rec-item__reason">{item._reason}</div>}
      </div>
    );
  }

  const diffColor = {
    beginner: "badge--primary",
    intermediate: "badge--warning",
    advanced: "badge--danger",
  };

  return (
    <div className="yoga-card">
      <div className="flex justify-between items-start mb-3">
        <div style={{ fontWeight: 600, fontSize: "var(--text-base)" }}>
          {item.name}
        </div>
        <span className={`badge ${diffColor[item.difficulty] || "badge--muted"}`}>
          {item.difficulty}
        </span>
      </div>
      <div
        style={{
          fontSize: "var(--text-sm)",
          color: "var(--color-text-secondary)",
          marginBottom: "var(--space-2)",
        }}
      >
        {item.description}
      </div>
      <div className="flex gap-2 flex-wrap mb-3">
        <span className="badge badge--muted">
          ⏱ {item.duration >= 60 ? `${Math.round(item.duration / 60)}min` : `${item.duration}s`}
        </span>
        {(item.purpose || []).map((p) => (
          <span key={p} className="badge badge--muted">
            {p}
          </span>
        ))}
      </div>
      <div
        style={{
          fontSize: "var(--text-xs)",
          color: "var(--color-text-muted)",
          borderTop: "1px solid var(--color-border)",
          paddingTop: "var(--space-2)",
        }}
      >
        📋 {item.instructions}
      </div>
      {item._reason && <div className="rec-item__reason">{item._reason}</div>}
    </div>
  );
}

export default RecommendationCard;
