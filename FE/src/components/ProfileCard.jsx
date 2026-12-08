function ProfileCard({ profile, isActive, onSelect, onEdit, onDelete }) {
  const genderEmoji =
    profile.gender === "men" ? "👨" : profile.gender === "women" ? "👩" : "👶";
  const genderTitle =
    profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1);
  const goalList =
    profile.goals && profile.goals.length > 0
      ? profile.goals
      : [profile.goal || "general_wellness"];

  return (
    <div className="log-row">
      <span className="log-row__icon">{genderEmoji}</span>
      <div style={{ flex: 1 }}>
        <div className="log-row__label">
          {profile.name}{" "}
          {isActive && (
            <span className="badge badge--primary" style={{ marginLeft: "8px" }}>
              Active
            </span>
          )}
        </div>
        <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
          {genderTitle} · {profile.age} yrs · BMI: {profile.bmi || "—"} ·{" "}
          {goalList.map((g) => g.replace(/_/g, " ")).join(", ")}
        </div>
      </div>
      <div className="flex gap-2" style={{ flexShrink: 0, flexWrap: "wrap" }}>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={() => onSelect(profile)}
        >
          Use This
        </button>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => onEdit(profile)}
        >
          ✏️ Edit
        </button>
        <button
          type="button"
          className="btn btn--danger btn--sm"
          onClick={() => onDelete(profile._id)}
        >
          🗑 Delete
        </button>
      </div>
    </div>
  );
}

export default ProfileCard;
