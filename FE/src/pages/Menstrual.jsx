import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import AuthContext from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { PHASES, getCurrentPhase } from "../utils/wellnessHelpers";
import "../css/style.css";
import "../css/dashboard.css";
import "../css/responsive.css";
import "../css/react-extras.css";

const SYMPTOMS = [
  "Cramps",
  "Bloating",
  "Fatigue",
  "Mood changes",
  "Headache",
  "Backache",
];

function Menstrual() {
  const { token, activeProfileId, selectActiveProfile } =
    useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeProfile, setActiveProfile] = useState(null);
  const [cycleLogs, setCycleLogs] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");

  // Form state for setup or new period log
  const [startDate, setStartDate] = useState("");
  const [cycleLength, setCycleLength] = useState("28");
  const [flow, setFlow] = useState("medium");
  const [symptoms, setSymptoms] = useState([]);
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Calendar view state (year & month index)
  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());

  async function fetchCycleData() {
    try {
      setLoading(true);
      setError("");

      const headers = { Authorization: `Bearer ${token}` };
      const profilesRes = await api.get("/profiles", { headers });
      const profiles = profilesRes.data?.data || [];

      if (profiles.length === 0) {
        setActiveProfile(null);
        setCycleLogs([]);
        return;
      }

      const chosen =
        profiles.find((p) => p._id === activeProfileId) ||
        profiles.find((p) => p.isPrimary) ||
        profiles[0];

      setActiveProfile(chosen);
      selectActiveProfile(chosen);

      const cycleRes = await api.get(`/cycle?profileId=${chosen._id}`, {
        headers,
      });
      setCycleLogs(cycleRes.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load cycle data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      fetchCycleData();
    }
  }, [token, activeProfileId]);

  function handleSymptomToggle(symVal) {
    setSymptoms((prev) =>
      prev.includes(symVal)
        ? prev.filter((s) => s !== symVal)
        : [...prev, symVal]
    );
  }

  async function handleSaveCycle(event) {
    event.preventDefault();
    if (!startDate) {
      setFormError("Please enter the period start date.");
      return;
    }
    const len = parseInt(cycleLength, 10) || 28;
    if (len < 15 || len > 60) {
      setFormError("Cycle length must be between 15 and 60 days.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");
      setStatusMessage("");
      const headers = { Authorization: `Bearer ${token}` };

      await api.post(
        "/cycle",
        {
          profileId: activeProfile._id,
          startDate,
          cycleLength: len,
          flow,
          symptoms,
          notes: notes.trim(),
        },
        { headers }
      );

      await api.put(
        `/profiles/${activeProfile._id}`,
        {
          cycleData: {
            ...(activeProfile.cycleData || {}),
            lastPeriodDate: startDate,
            cycleLength: len,
            symptoms,
          },
        },
        { headers }
      );

      setStartDate("");
      setSymptoms([]);
      setNotes("");
      setStatusMessage("Cycle log saved successfully!");
      await fetchCycleData();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save cycle log.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCycle(cycleId) {
    try {
      setError("");
      await api.delete(`/cycle/${cycleId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStatusMessage("Cycle entry deleted.");
      await fetchCycleData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete cycle entry.");
    }
  }

  function handlePrevMonth() {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((prev) => prev - 1);
    } else {
      setCalMonth((prev) => prev - 1);
    }
  }

  function handleNextMonth() {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((prev) => prev + 1);
    } else {
      setCalMonth((prev) => prev + 1);
    }
  }

  function handleCurrentMonth() {
    const today = new Date();
    setCalYear(today.getFullYear());
    setCalMonth(today.getMonth());
  }

  const effectiveLastDate =
    activeProfile?.cycleData?.lastPeriodDate || cycleLogs[0]?.startDate || "";
  const effectiveCycleLength =
    activeProfile?.cycleData?.cycleLength || cycleLogs[0]?.cycleLength || 28;

  const phaseInfo = effectiveLastDate
    ? getCurrentPhase(effectiveLastDate, effectiveCycleLength)
    : null;

  function buildCalendarCells() {
    if (!effectiveLastDate) return [];
    const firstDay = new Date(calYear, calMonth, 1);
    const lastDay = new Date(calYear, calMonth + 1, 0);
    const totalDays = lastDay.getDate();
    const startDow = firstDay.getDay();
    const baseDate = new Date(effectiveLastDate + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const cycleLen = Number(effectiveCycleLength) || 28;
    const periodDuration = 5;

    const cells = [];
    for (let i = 0; i < startDow; i++) {
      cells.push({ key: `empty-${i}`, empty: true });
    }

    for (let d = 1; d <= totalDays; d++) {
      const currDate = new Date(calYear, calMonth, d);
      currDate.setHours(0, 0, 0, 0);
      const diffDays = Math.round(
        (currDate.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      const cycleIndex = Math.floor(diffDays / cycleLen);
      const dayOfCycle = (((diffDays % cycleLen) + cycleLen) % cycleLen) + 1;

      const isLoggedPeriod = cycleLogs.some((log) => {
        if (!log.startDate) return false;
        const lStart = new Date(log.startDate + "T00:00:00");
        const lDiff = Math.round(
          (currDate.getTime() - lStart.getTime()) / (1000 * 60 * 60 * 24)
        );
        return lDiff >= 0 && lDiff < periodDuration;
      });

      const classes = ["cycle-day"];
      if (isLoggedPeriod || (dayOfCycle >= 1 && dayOfCycle <= periodDuration && cycleIndex <= 0)) {
        classes.push("cycle-day--period");
      } else if (dayOfCycle >= 1 && dayOfCycle <= periodDuration && cycleIndex > 0) {
        classes.push("cycle-day--predicted");
      } else if (dayOfCycle === 14) {
        classes.push("cycle-day--ovulation");
      } else if (dayOfCycle >= 11 && dayOfCycle <= 16) {
        classes.push("cycle-day--fertile");
      }

      if (currDate.getTime() === today.getTime()) {
        classes.push("cycle-day--today");
      }

      cells.push({
        key: `day-${calYear}-${calMonth}-${d}`,
        empty: false,
        day: d,
        className: classes.join(" "),
      });
    }
    return cells;
  }

  const monthLabel = new Date(calYear, calMonth, 1).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric" }
  );

  return (
    <>
      <Navbar />
      <main className="main-content">
        <div className="container">
          <div className="mb-6">
            <h1
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "var(--text-2xl)",
                fontWeight: "var(--weight-bold)",
              }}
            >
              🌸 Cycle Wellness
            </h1>
            <p className="text-muted text-sm mt-1">
              General wellness suggestions based on your estimated cycle phase.
              Always consult a healthcare professional for medical concerns.
            </p>
          </div>

          <div className="alert alert--warning mb-6">
            <span className="alert__icon">⚕️</span>
            <div className="alert__body">
              <div className="alert__title">Important Disclaimer</div>
              This module provides general wellness suggestions only. Cycle
              predictions are estimates based on average cycle length. WellSync
              does NOT diagnose medical conditions.
            </div>
          </div>

          {loading && (
            <div style={{ textAlign: "center", padding: "var(--space-12)" }}>
              <div className="spinner"></div>
              <p className="text-muted mt-4">Loading cycle information…</p>
            </div>
          )}

          {error && (
            <div className="alert alert--danger mb-6">
              <span className="alert__icon">⚠</span>
              <div className="alert__body">{error}</div>
            </div>
          )}

          {statusMessage && (
            <div className="alert alert--success mb-6">
              <span className="alert__icon">✓</span>
              <div className="alert__body">{statusMessage}</div>
            </div>
          )}

          {!loading && !error && !activeProfile && (
            <div className="card text-center" style={{ padding: "var(--space-12)" }}>
              <div style={{ fontSize: "3rem", marginBottom: "var(--space-4)" }}>
                👤
              </div>
              <h2 className="no-profile-title">No Profile Found</h2>
              <p className="text-muted">
                Please <Link to="/profile">create a profile</Link> first to
                track wellness cycles.
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            activeProfile &&
            activeProfile.gender !== "women" && (
              <div
                className="card text-center"
                style={{ padding: "var(--space-12)" }}
              >
                <div style={{ fontSize: "3rem", marginBottom: "var(--space-4)" }}>
                  🌸
                </div>
                <h2
                  style={{
                    fontFamily: "var(--font-heading)",
                    marginBottom: "var(--space-3)",
                  }}
                >
                  Women's Wellness Module
                </h2>
                <p className="text-muted">
                  This section is designed for women's profiles.{" "}
                  <Link to="/profile">Create or select a Women's profile</Link> to
                  access cycle wellness features.
                </p>
              </div>
            )}

          {!loading &&
            !error &&
            activeProfile &&
            activeProfile.gender === "women" && (
              <>
                {phaseInfo && (
                  <>
                    <div className="cycle-summary mb-6">
                      <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
                        <div>
                          <div
                            style={{
                              fontSize: "2rem",
                              marginBottom: "var(--space-2)",
                            }}
                          >
                            {phaseInfo.phase.emoji}
                          </div>
                          <h2
                            style={{
                              fontFamily: "var(--font-heading)",
                              fontSize: "var(--text-xl)",
                              fontWeight: "var(--weight-bold)",
                            }}
                          >
                            {phaseInfo.phase.label}
                          </h2>
                          <div className="text-muted text-sm">
                            {phaseInfo.phase.days}
                          </div>
                        </div>
                        <div className="flex gap-3 flex-wrap">
                          <div
                            className="stat-card"
                            style={{ minWidth: "120px", padding: "var(--space-4)" }}
                          >
                            <div className="stat-card__value">
                              {phaseInfo.dayOfCycle}
                            </div>
                            <div className="stat-card__label">Day of Cycle</div>
                          </div>
                          <div
                            className="stat-card"
                            style={{ minWidth: "120px", padding: "var(--space-4)" }}
                          >
                            <div
                              className="stat-card__value"
                              style={{ fontSize: "var(--text-lg)" }}
                            >
                              {phaseInfo.daysToNext > 0
                                ? `${phaseInfo.daysToNext}d`
                                : "Due!"}
                            </div>
                            <div className="stat-card__label">
                              Days to Next Period*
                            </div>
                          </div>
                          <div
                            className="stat-card"
                            style={{ minWidth: "120px", padding: "var(--space-4)" }}
                          >
                            <div className="stat-card__value">
                              {effectiveCycleLength}
                            </div>
                            <div className="stat-card__label">Cycle Length</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="card mb-6">
                      <div className="card__header">
                        <h3 className="card__title">
                          📅 Cycle Calendar & Forecast
                        </h3>
                        <span className="badge badge--primary text-xs">
                          Multi-Month Forecast
                        </span>
                      </div>

                      <div className="flex justify-between items-center flex-wrap gap-3 mb-4">
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={handlePrevMonth}
                        >
                          ◀ Prev Month
                        </button>
                        <div
                          style={{
                            fontFamily: "var(--font-heading)",
                            fontWeight: 700,
                            fontSize: "var(--text-base)",
                          }}
                        >
                          {monthLabel}
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={handleCurrentMonth}
                          >
                            Current Month
                          </button>
                          <button
                            type="button"
                            className="btn btn--secondary btn--sm"
                            onClick={handleNextMonth}
                          >
                            Next Month ▶
                          </button>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(7, 1fr)",
                          gap: "6px",
                          textAlign: "center",
                          marginBottom: "var(--space-2)",
                        }}
                      >
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                          (dayName) => (
                            <div
                              key={dayName}
                              style={{
                                fontSize: "11px",
                                fontWeight: 700,
                                color: "var(--color-text-muted)",
                                padding: "4px",
                              }}
                            >
                              {dayName}
                            </div>
                          )
                        )}
                      </div>

                      <div className="cycle-calendar" style={{ marginTop: 0 }}>
                        {buildCalendarCells().map((cell) =>
                          cell.empty ? (
                            <div
                              key={cell.key}
                              className="cycle-day cycle-day--empty"
                            ></div>
                          ) : (
                            <div key={cell.key} className={cell.className}>
                              {cell.day}
                            </div>
                          )
                        )}
                      </div>

                      <div className="cycle-legend">
                        <div className="cycle-legend__item">
                          <div
                            className="cycle-legend__dot"
                            style={{ background: "hsl(0,72%,55%)" }}
                          ></div>
                          Period (est.)
                        </div>
                        <div className="cycle-legend__item">
                          <div
                            className="cycle-legend__dot"
                            style={{ background: "hsl(280,65%,60%)" }}
                          ></div>
                          Predicted Next Period
                        </div>
                        <div className="cycle-legend__item">
                          <div
                            className="cycle-legend__dot"
                            style={{ background: "hsl(38,92%,50%)" }}
                          ></div>
                          Ovulation Peak (est.)
                        </div>
                        <div className="cycle-legend__item">
                          <div
                            className="cycle-legend__dot"
                            style={{ background: "hsl(152,58%,40%)" }}
                          ></div>
                          Fertile Window (est.)
                        </div>
                        <div className="cycle-legend__item">
                          <div
                            className="cycle-legend__dot"
                            style={{
                              background: "var(--color-primary)",
                              boxShadow: "0 0 0 2px var(--color-primary-light)",
                            }}
                          ></div>
                          Today
                        </div>
                      </div>
                    </div>

                    <div
                      className="card mb-6"
                      style={{
                        borderColor: phaseInfo.phase.color,
                        background: phaseInfo.phase.bgColor,
                      }}
                    >
                      <div className="card__header">
                        <h3 className="card__title">
                          💡 {phaseInfo.phase.label} – Wellness Suggestions
                        </h3>
                        <span className="badge badge--muted">
                          General wellness only
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "var(--space-3)",
                        }}
                      >
                        {phaseInfo.phase.suggestions.map((s, idx) => (
                          <div
                            key={idx}
                            className="rec-item"
                            style={{
                              border: "none",
                              padding: "var(--space-3) 0",
                              borderBottom: "1px solid var(--color-border)",
                            }}
                          >
                            <div
                              className="text-sm"
                              style={{ color: "var(--color-text-secondary)" }}
                            >
                              {s}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2 flex-wrap mt-4">
                        {phaseInfo.phase.activities.map((a) => (
                          <span key={a} className="badge badge--primary">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="section-title mt-4">🌀 The 4 Cycle Phases</div>
                    <div className="phase-grid mb-6">
                      {Object.entries(PHASES).map(([key, phase]) => (
                        <div
                          key={key}
                          className={
                            phaseInfo.phaseKey === key
                              ? "phase-card active-phase"
                              : "phase-card"
                          }
                        >
                          <span className="phase-card__emoji">{phase.emoji}</span>
                          <div className="phase-card__name">
                            {phase.label}
                            {phaseInfo.phaseKey === key ? " ← You are here" : ""}
                          </div>
                          <div className="phase-card__days">{phase.days}</div>
                          <div className="phase-card__tips">{phase.note}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <div className="card mb-6">
                  <div className="card__header">
                    <h3 className="card__title">
                      {phaseInfo
                        ? "📝 Log a New Period Start"
                        : "🌸 Set Up Cycle Tracking"}
                    </h3>
                  </div>
                  <form onSubmit={handleSaveCycle}>
                    <div className="grid grid-3 gap-4">
                      <div className="form-group">
                        <label
                          className="form-label"
                          htmlFor="cycle-start-date"
                        >
                          Period Start Date <span className="required">*</span>
                        </label>
                        <input
                          className="form-input"
                          type="date"
                          id="cycle-start-date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="cycle-len">
                          Cycle Length (days)
                        </label>
                        <input
                          className="form-input"
                          type="number"
                          id="cycle-len"
                          value={cycleLength}
                          onChange={(e) => setCycleLength(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="cycle-flow">
                          Flow
                        </label>
                        <select
                          className="form-select"
                          id="cycle-flow"
                          value={flow}
                          onChange={(e) => setFlow(e.target.value)}
                        >
                          <option value="light">Light</option>
                          <option value="medium">Medium</option>
                          <option value="heavy">Heavy</option>
                          <option value="spotting">Spotting</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Symptoms (optional)</label>
                      <div className="symptom-checkboxes">
                        {SYMPTOMS.map((sym) => {
                          const symVal = sym.toLowerCase().replace(" ", "_");
                          const checked = symptoms.includes(symVal);
                          return (
                            <label
                              key={symVal}
                              className={
                                checked
                                  ? "symptom-check symptom-check--checked"
                                  : "symptom-check"
                              }
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleSymptomToggle(symVal)}
                              />
                              <span>{sym}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="cycle-notes">
                        Notes (optional)
                      </label>
                      <input
                        className="form-input"
                        type="text"
                        id="cycle-notes"
                        placeholder="Any additional notes..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </div>

                    {formError && (
                      <p
                        style={{
                          color: "var(--color-danger)",
                          fontSize: "var(--text-sm)",
                          marginBottom: "var(--space-3)",
                        }}
                      >
                        ⚠ {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="btn btn--primary"
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "Log Period Start"}
                    </button>
                  </form>
                </div>

                <div className="section-title">📋 Cycle History</div>
                <div className="card">
                  {cycleLogs.length === 0 ? (
                    <p
                      className="text-muted text-sm"
                      style={{ padding: "var(--space-4)" }}
                    >
                      No cycle history logged yet.
                    </p>
                  ) : (
                    cycleLogs.map((log) => (
                      <div key={log._id} className="log-row">
                        <span className="log-row__icon">🌸</span>
                        <div style={{ flex: 1 }}>
                          <div className="log-row__label">
                            Period Started: {log.startDate}
                          </div>
                          <div
                            style={{
                              fontSize: "var(--text-xs)",
                              color: "var(--color-text-muted)",
                            }}
                          >
                            Cycle length: {log.cycleLength || 28} days · Flow:{" "}
                            {log.flow}
                            {log.symptoms?.length > 0
                              ? ` · Symptoms: ${log.symptoms.join(", ")}`
                              : ""}
                          </div>
                        </div>
                        <span className="badge badge--women">
                          {log.cycleLength || 28}d
                        </span>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => handleDeleteCycle(log._id)}
                        >
                          ✕
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="alert alert--warning mt-6">
                  <span className="alert__icon">⚕️</span>
                  <div className="alert__body">
                    <div className="alert__title">Medical Disclaimer</div>
                    WellSync's cycle tracking provides general wellness
                    suggestions based on typical cycle patterns. It does not
                    diagnose PCOS, endometriosis, or any medical condition. For
                    any medical concerns, please consult a qualified
                    gynecologist or healthcare professional.
                  </div>
                </div>
              </>
            )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default Menstrual;
