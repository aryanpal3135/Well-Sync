import { calculateWellnessScoreFromBackendLogs } from "../utils/wellnessHelpers";

// Plain HTML and CSS bar charts replacing Chart.js from CE1
function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

function formatDay(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
}

function ProgressBars({ logs, profile, hydrationTarget, sleepTarget }) {
  const days = getLast7Days();

  const dailyData = days.map((day) => {
    const dayLogs = (logs || []).filter((l) => l.date === day);
    const water = dayLogs.reduce((s, l) => s + (l.waterIntake || 0), 0);
    const sleepEntries = dayLogs.filter((l) => (l.sleepHours || 0) > 0);
    const sleep =
      sleepEntries.length > 0
        ? sleepEntries[sleepEntries.length - 1].sleepHours
        : 0;
    const exerciseSessions = dayLogs.filter(
      (l) =>
        l.activityType === "exercise" ||
        l.activityType === "yoga" ||
        (!l.activityType && (l.workoutMinutes || 0) > 0) ||
        (l.activityType === "daily" && (l.workoutMinutes || 0) > 0)
    ).length;

    const logsUpToDay = (logs || []).filter((l) => l.date <= day);
    const score = profile
      ? calculateWellnessScoreFromBackendLogs(profile, logsUpToDay).total
      : 0;

    return {
      date: day,
      label: formatDay(day),
      water,
      sleep,
      exerciseSessions,
      score,
    };
  });

  const maxWater = Math.max(
    hydrationTarget || 2000,
    ...dailyData.map((d) => d.water)
  );
  const maxSleep = Math.max(
    sleepTarget || 8,
    10,
    ...dailyData.map((d) => d.sleep)
  );
  const maxExercise = Math.max(4, ...dailyData.map((d) => d.exerciseSessions));

  return (
    <div className="charts-grid mb-6">
      <div className="card">
        <div className="card__header">
          <h3 className="card__title">💧 Daily Water Intake (ml)</h3>
          <span className="badge badge--muted">Target: {hydrationTarget} ml</span>
        </div>
        <div className="css-bar-chart">
          {dailyData.map((d) => {
            const pct = Math.min(100, Math.round((d.water / maxWater) * 100));
            return (
              <div key={d.date} className="css-bar-col">
                <span className="css-bar-value">{d.water}</span>
                <div className="css-bar-track">
                  <div
                    className="css-bar-fill"
                    style={{
                      height: `${pct}%`,
                      backgroundColor: "var(--color-secondary)",
                    }}
                  ></div>
                </div>
                <span className="css-bar-label">{d.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="card__header">
          <h3 className="card__title">😴 Daily Sleep Duration (hours)</h3>
          <span className="badge badge--muted">Target: {sleepTarget}h</span>
        </div>
        <div className="css-bar-chart">
          {dailyData.map((d) => {
            const pct = Math.min(100, Math.round((d.sleep / maxSleep) * 100));
            return (
              <div key={d.date} className="css-bar-col">
                <span className="css-bar-value">{d.sleep}h</span>
                <div className="css-bar-track">
                  <div
                    className="css-bar-fill"
                    style={{
                      height: `${pct}%`,
                      backgroundColor: "var(--color-accent-women)",
                    }}
                  ></div>
                </div>
                <span className="css-bar-label">{d.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="card__header">
          <h3 className="card__title">🏋️ Exercise Sessions per Day</h3>
          <span className="badge badge--muted">Last 7 days</span>
        </div>
        <div className="css-bar-chart">
          {dailyData.map((d) => {
            const pct = Math.min(
              100,
              Math.round((d.exerciseSessions / maxExercise) * 100)
            );
            return (
              <div key={d.date} className="css-bar-col">
                <span className="css-bar-value">{d.exerciseSessions}</span>
                <div className="css-bar-track">
                  <div
                    className="css-bar-fill"
                    style={{
                      height: `${pct}%`,
                      backgroundColor: "var(--color-primary)",
                    }}
                  ></div>
                </div>
                <span className="css-bar-label">{d.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="card__header">
          <h3 className="card__title">🌟 Wellness Score Trend (0–100)</h3>
          <span className="badge badge--muted">Last 7 days</span>
        </div>
        <div className="css-bar-chart">
          {dailyData.map((d) => {
            const pct = Math.min(100, Math.max(0, d.score));
            return (
              <div key={d.date} className="css-bar-col">
                <span className="css-bar-value">{d.score}</span>
                <div className="css-bar-track">
                  <div
                    className="css-bar-fill"
                    style={{
                      height: `${pct}%`,
                      backgroundColor: "var(--color-warning)",
                    }}
                  ></div>
                </div>
                <span className="css-bar-label">{d.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ProgressBars;
