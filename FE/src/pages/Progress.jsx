import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import AuthContext from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LogForm from "../components/LogForm";
import ProgressBars from "../components/ProgressBars";
import {
  calculateHydration,
  getCurrentPhase,
  getSleepRecommendation,
} from "../utils/wellnessHelpers";
import "../css/style.css";
import "../css/dashboard.css";
import "../css/responsive.css";
import "../css/react-extras.css";

const ACTIVITY_ICONS = {
  water: "💧",
  sleep: "😴",
  exercise: "🏋️",
  meal: "🍎",
  yoga: "🧘",
  daily: "📋",
};

function formatLogSummary(log) {
  if (log.activityType && log.activityType !== "daily") {
    const label =
      log.activityType.charAt(0).toUpperCase() + log.activityType.slice(1);
    return {
      icon: ACTIVITY_ICONS[log.activityType] || "📋",
      title: label,
      amount: `${log.activityValue} ${log.activityUnit || ""}`.trim(),
    };
  }
  return {
    icon: "📋",
    title: "Daily Health Log",
    amount: `💧 ${log.waterIntake}ml · 😴 ${log.sleepHours}h · 🏋️ ${log.workoutMinutes}m`,
  };
}

function Progress() {
  const { token, activeProfileId, selectActiveProfile } =
    useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeProfile, setActiveProfile] = useState(null);
  const [logs, setLogs] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  async function fetchProgressData() {
    try {
      setLoading(true);
      setError("");

      const headers = { Authorization: `Bearer ${token}` };
      const profilesRes = await api.get("/profiles", { headers });
      const profiles = profilesRes.data?.data || [];

      if (profiles.length === 0) {
        setActiveProfile(null);
        setLogs([]);
        return;
      }

      const chosen =
        profiles.find((p) => p._id === activeProfileId) ||
        profiles.find((p) => p.isPrimary) ||
        profiles[0];

      setActiveProfile(chosen);
      selectActiveProfile(chosen);

      const logsRes = await api.get(`/logs?profileId=${chosen._id}`, {
        headers,
      });
      setLogs(logsRes.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load progress logs.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      fetchProgressData();
    }
  }, [token, activeProfileId]);

  async function handleAddLog(formPayload) {
    if (!activeProfile) return;
    try {
      setSubmitting(true);
      setError("");
      setStatusMessage("");
      const headers = { Authorization: `Bearer ${token}` };

      await api.post(
        "/logs",
        {
          profileId: activeProfile._id,
          ...formPayload,
        },
        { headers }
      );

      setStatusMessage("Activity logged and saved to MongoDB!");
      await fetchProgressData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save log entry.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteLog(logId) {
    try {
      setError("");
      await api.delete(`/logs/${logId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStatusMessage("Log entry removed.");
      await fetchProgressData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete log entry.");
    }
  }

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekLogs = logs.filter((l) => new Date(l.date) >= weekAgo);

  const totalWater7d = weekLogs.reduce((s, l) => s + (l.waterIntake || 0), 0);
  const exerciseSessions = weekLogs.filter(
    (l) =>
      l.activityType === "exercise" ||
      (!l.activityType && (l.workoutMinutes || 0) > 0) ||
      (l.activityType === "daily" && (l.workoutMinutes || 0) > 0)
  ).length;
  const sleepByDay = {};
  weekLogs.forEach((l) => {
    if ((l.sleepHours || 0) > 0) {
      sleepByDay[l.date] = (sleepByDay[l.date] || 0) + l.sleepHours;
    }
  });
  const sleepDayTotals = Object.values(sleepByDay);
  const avgSleep =
    sleepDayTotals.length > 0
      ? (
          sleepDayTotals.reduce((s, v) => s + v, 0) / sleepDayTotals.length
        ).toFixed(1)
      : "—";
  const yogaSessions = weekLogs.filter((l) => l.activityType === "yoga").length;

  const hydrationTarget = activeProfile
    ? calculateHydration(activeProfile).ml
    : 2000;
  const sleepTarget = activeProfile
    ? getSleepRecommendation(activeProfile.age).min
    : 8;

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
              📈 Progress Tracking
            </h1>
            <p className="text-muted text-sm mt-1">
              Log your daily activities and visualize your wellness journey over
              the past 7 days.
            </p>
          </div>

          {loading && (
            <div style={{ textAlign: "center", padding: "var(--space-16)" }}>
              <div className="spinner"></div>
              <p className="text-muted mt-4">Loading progress data…</p>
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
              <div className="no-profile-icon">👤</div>
              <h2 className="no-profile-title">No Profile Found</h2>
              <p className="no-profile-msg">
                You need a wellness profile to track progress. Create one to
                start logging and visualizing your health journey.
              </p>
              <Link to="/profile" className="btn btn--primary btn--lg">
                👤 Create My Profile
              </Link>
            </div>
          )}

          {!loading && !error && activeProfile && (
            <>
              <LogForm onSubmitLog={handleAddLog} submitting={submitting} />

              <div className="section-title">📊 This Week's Summary</div>
              <div className="stats-summary stagger">
                <div className="stat-card animate-fadeIn">
                  <div
                    className="stat-card__icon"
                    style={{ background: "var(--color-secondary-light)" }}
                  >
                    💧
                  </div>
                  <div className="stat-card__value">
                    {(totalWater7d / 1000).toFixed(1)}L
                  </div>
                  <div className="stat-card__label">Total Water (7 days)</div>
                </div>
                <div className="stat-card animate-fadeIn">
                  <div
                    className="stat-card__icon"
                    style={{ background: "var(--color-primary-light)" }}
                  >
                    🏋️
                  </div>
                  <div className="stat-card__value">{exerciseSessions}</div>
                  <div className="stat-card__label">Exercise Sessions</div>
                </div>
                <div className="stat-card animate-fadeIn">
                  <div
                    className="stat-card__icon"
                    style={{ background: "var(--color-accent-women-light)" }}
                  >
                    😴
                  </div>
                  <div className="stat-card__value">{avgSleep}h</div>
                  <div className="stat-card__label">Avg Sleep/Night</div>
                </div>
                <div className="stat-card animate-fadeIn">
                  <div
                    className="stat-card__icon"
                    style={{ background: "var(--color-accent-child-light)" }}
                  >
                    🧘
                  </div>
                  <div className="stat-card__value">{yogaSessions}</div>
                  <div className="stat-card__label">Yoga Sessions</div>
                </div>
              </div>

              <div className="section-title">📉 7-Day Activity Charts</div>
              <ProgressBars
                logs={logs}
                profile={activeProfile}
                hydrationTarget={hydrationTarget}
                sleepTarget={sleepTarget}
              />

              <div className="section-title">🗂️ Recent Log Entries</div>
              <div className="card mb-6">
                {logs.length === 0 ? (
                  <p
                    className="text-muted text-sm text-center"
                    style={{ padding: "var(--space-6)" }}
                  >
                    No activities logged yet. Start logging above!
                  </p>
                ) : (
                  <div className="log-table">
                    {logs.map((log) => {
                      const info = formatLogSummary(log);
                      return (
                        <div key={log._id} className="log-row">
                          <span className="log-row__icon">{info.icon}</span>
                          <div style={{ flex: 1 }}>
                            <div className="log-row__label">{info.title}</div>
                            <div
                              style={{
                                fontSize: "var(--text-xs)",
                                color: "var(--color-text-muted)",
                              }}
                            >
                              {log.date}
                              {log.notes ? ` · ${log.notes}` : ""}
                            </div>
                          </div>
                          <div className="font-mono text-sm">{info.amount}</div>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            aria-label="Delete log"
                            onClick={() => handleDeleteLog(log._id)}
                          >
                            ✕
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {activeProfile.gender === "women" &&
                activeProfile.cycleData?.lastPeriodDate && (
                  <div>
                    {(() => {
                      const info = getCurrentPhase(
                        activeProfile.cycleData.lastPeriodDate,
                        activeProfile.cycleData.cycleLength
                      );
                      return (
                        <div
                          className="card mb-6"
                          style={{ borderLeft: `4px solid ${info.phase.color}` }}
                        >
                          <div className="flex items-center gap-4">
                            <div style={{ fontSize: "2.5rem" }}>
                              {info.phase.emoji}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div
                                style={{
                                  fontWeight: 700,
                                  fontSize: "var(--text-lg)",
                                  color: info.phase.color,
                                }}
                              >
                                {info.phase.label}
                              </div>
                              <div className="text-sm text-muted mt-1">
                                {info.phase.note}
                              </div>
                              <div className="flex gap-3 mt-3 flex-wrap">
                                <span className="badge badge--women">
                                  📅 Day {info.dayOfCycle} of cycle
                                </span>
                                <span className="badge badge--muted">
                                  Next period ~{info.daysToNext} days
                                </span>
                              </div>
                            </div>
                            <Link
                              to="/menstrual"
                              className="btn btn--secondary btn--sm"
                            >
                              🌸 Full Details
                            </Link>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

              <div className="alert alert--info mt-6">
                <span className="alert__icon">⚕️</span>
                <div className="alert__body">
                  Activity logs are synced with MongoDB. The Wellness Score is an
                  educational tracking tool, not a medical measurement.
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

export default Progress;
