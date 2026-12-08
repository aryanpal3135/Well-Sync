import { useState } from "react";

function LogForm({ onSubmitLog, submitting }) {
  const todayStr = new Date().toISOString().split("T")[0];

  const [date, setDate] = useState(todayStr);
  const [waterIntake, setWaterIntake] = useState("");
  const [sleepHours, setSleepHours] = useState("");
  const [workoutMinutes, setWorkoutMinutes] = useState("");
  const [caloriesBurned, setCaloriesBurned] = useState("");
  const [mood, setMood] = useState("good");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const water = waterIntake === "" ? 0 : Number(waterIntake);
    const sleep = sleepHours === "" ? 0 : Number(sleepHours);
    const workout = workoutMinutes === "" ? 0 : Number(workoutMinutes);
    const calories = caloriesBurned === "" ? 0 : Number(caloriesBurned);

    if (!date) {
      setError("Please select a date.");
      return;
    }
    if (water <= 0 && sleep <= 0 && workout <= 0 && calories <= 0) {
      setError("Please enter at least one positive wellness metric.");
      return;
    }
    if (water < 0 || water > 10000) {
      setError("Water intake must be between 0 and 10,000 ml.");
      return;
    }
    if (sleep < 0 || sleep > 24) {
      setError("Sleep hours must be between 0 and 24.");
      return;
    }
    if (workout < 0 || workout > 300) {
      setError("Workout minutes must be between 0 and 300.");
      return;
    }

    setError("");
    onSubmitLog({
      date,
      waterIntake: water,
      sleepHours: sleep,
      workoutMinutes: workout,
      caloriesBurned: calories,
      mood,
      notes: notes.trim(),
    });

    setWaterIntake("");
    setSleepHours("");
    setWorkoutMinutes("");
    setCaloriesBurned("");
    setNotes("");
  }

  return (
    <div className="log-form-card mb-6">
      <h2 className="section-title" style={{ marginBottom: "var(--space-4)" }}>
        ✏️ Log Daily Activity
      </h2>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-2 gap-4">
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

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="log-mood">
              Mood
            </label>
            <select
              className="form-select"
              id="log-mood"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
            >
              <option value="great">😊 Great</option>
              <option value="good">🙂 Good</option>
              <option value="neutral">😐 Neutral</option>
              <option value="low">😔 Low</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="log-water">
              Water Intake (ml)
            </label>
            <input
              className="form-input"
              type="number"
              id="log-water"
              placeholder="e.g., 2000"
              value={waterIntake}
              onChange={(e) => setWaterIntake(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="log-sleep">
              Sleep Duration (hours)
            </label>
            <input
              className="form-input"
              type="number"
              step="0.5"
              id="log-sleep"
              placeholder="e.g., 7.5"
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="log-workout">
              Workout / Yoga (minutes)
            </label>
            <input
              className="form-input"
              type="number"
              id="log-workout"
              placeholder="e.g., 45"
              value={workoutMinutes}
              onChange={(e) => setWorkoutMinutes(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="log-calories">
              Calories Burned (kcal)
            </label>
            <input
              className="form-input"
              type="number"
              id="log-calories"
              placeholder="e.g., 350"
              value={caloriesBurned}
              onChange={(e) => setCaloriesBurned(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group mt-4" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="log-notes">
            Note (optional)
          </label>
          <input
            className="form-input"
            type="text"
            id="log-notes"
            placeholder="e.g., Morning run, slept well…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {error && (
          <p style={{ color: "var(--color-danger)", fontSize: "var(--text-sm)", marginTop: "var(--space-3)" }}>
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
