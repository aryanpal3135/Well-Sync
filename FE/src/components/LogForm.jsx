import { useState } from "react";

const ACTIVITY_META = {
  water: {
    label: "Water intake",
    unit: "ml",
    max: 10000,
    hint: "Maximum 10,000 ml (10 litres) per day.",
  },
  sleep: {
    label: "Sleep duration",
    unit: "hours",
    max: 16,
    hint: "Maximum 16 hours — please enter a realistic sleep duration.",
  },
  exercise: {
    label: "Exercise session",
    unit: "minutes",
    max: 300,
    hint: "Maximum 300 minutes (5 hours) per session.",
  },
  meal: {
    label: "Meal count",
    unit: "meals",
    max: 10,
    hint: "Maximum 10 meals — please enter a realistic value.",
  },
  yoga: {
    label: "Yoga session",
    unit: "minutes",
    max: 180,
    hint: "Maximum 180 minutes (3 hours) per session.",
  },
};

function LogForm({ onSubmitLog, submitting }) {
  const todayStr = new Date().toISOString().split("T")[0];

  const [activityType, setActivityType] = useState("");
  const [value, setValue] = useState("");
  const [date, setDate] = useState(todayStr);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const currentUnit = ACTIVITY_META[activityType]?.unit || "unit";

  function handleSubmit(event) {
    event.preventDefault();

    const numVal = parseFloat(value);
    if (!activityType) {
      setError("Please select an activity type.");
      return;
    }
    if (isNaN(numVal) || numVal <= 0) {
      setError("Please enter a valid positive value.");
      return;
    }
    if (!date) {
      setError("Please select a date.");
      return;
    }

    const limit = ACTIVITY_META[activityType];
    if (limit && numVal > limit.max) {
      setError(`${limit.label} value seems unrealistic. ${limit.hint}`);
      return;
    }

    setError("");

    const payload = {
      date,
      activityType,
      activityValue: numVal,
      activityUnit: limit.unit,
      waterIntake: activityType === "water" ? numVal : 0,
      sleepHours: activityType === "sleep" ? numVal : 0,
      workoutMinutes:
        activityType === "exercise" || activityType === "yoga" ? numVal : 0,
      caloriesBurned: activityType === "meal" ? numVal : 0,
      notes: notes.trim(),
    };

    onSubmitLog(payload);
    setActivityType("");
    setValue("");
    setNotes("");
  }

  return (
    <div className="log-form-card mb-6">
      <h2 className="section-title" style={{ marginBottom: "var(--space-4)" }}>
        ✏️ Log an Activity
      </h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-3 gap-4">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="log-type">
              Activity Type <span className="required">*</span>
            </label>
            <select
              className="form-select"
              id="log-type"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
            >
              <option value="">Select activity…</option>
              <option value="water">💧 Water Intake</option>
              <option value="sleep">😴 Sleep</option>
              <option value="exercise">🏋️ Exercise Session</option>
              <option value="meal">🍎 Meal Followed</option>
              <option value="yoga">🧘 Yoga / Mindfulness</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="log-value">
              Value <span className="required">*</span>
            </label>
            <div className="flex gap-2">
              <input
                className="form-input"
                type="number"
                step="any"
                id="log-value"
                placeholder="Enter amount"
                style={{ flex: 1 }}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
              <span
                className="badge badge--muted"
                style={{
                  alignSelf: "center",
                  whiteSpace: "nowrap",
                  padding: "var(--space-3)",
                }}
              >
                {currentUnit}
              </span>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="log-date">
              Date <span className="required">*</span>
            </label>
            <input
              className="form-input"
              type="date"
              id="log-date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group mt-4" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="log-note">
            Note (optional)
          </label>
          <input
            className="form-input"
            type="text"
            id="log-note"
            placeholder="e.g., Morning run, slept well…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {error && (
          <p
            style={{
              color: "var(--color-danger)",
              fontSize: "var(--text-sm)",
              marginTop: "var(--space-3)",
            }}
          >
            ⚠ {error}
          </p>
        )}

        <button
          type="submit"
          className="btn btn--primary mt-4"
          disabled={submitting}
        >
          {submitting ? "Saving..." : "Save Log Entry"}
        </button>
      </form>
    </div>
  );
}

export default LogForm;
