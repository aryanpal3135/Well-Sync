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

function Progress() {
  const { token, activeProfileId, selectActiveProfile } =
    useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeProfile, setActiveProfile] = useState(null);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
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
        setStats(null);
        return;
      }

      const chosen =
        profiles.find((p) => p._id === activeProfileId) ||
        profiles.find((p) => p.isPrimary) ||
        profiles[0];

      setActiveProfile(chosen);
      selectActiveProfile(chosen);

      const [logsRes, statsRes] = await Promise.all([
        api.get(`/logs?profileId=${chosen._id}`, { headers }),
        api.get(`/logs/stats?profileId=${chosen._id}&days=7`, { headers }),
      ]);

      setLogs(logsRes.data?.data || []);
      setStats(statsRes.data?.data || null);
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

      setStatusMessage("Activity logged successfully!");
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
                    {((stats?.totals?.water || 0) / 1000).toFixed(1)}L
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
                  <div className="stat-card__value">
                    {stats?.totals?.workout || 0}m
                  </div>
                  <div className="stat-card__label">Total Workout (7 days)</div>
                </div>
                <div className="stat-card animate-fadeIn">
                  <div
                    className="stat-card__icon"
                    style={{ background: "var(--color-accent-women-light)" }}
                  >
                    😴
                  </div>
                  <div className="stat-card__value">
                    {stats?.averages?.avgSleep || "—"}h
                  </div>
                  <div className="stat-card__label">Avg Sleep / Night</div>
                </div>
                <div className="stat-card animate-fadeIn">
                  <div
                    className="stat-card__icon"
                    style={{ background: "var(--color-accent-child-light)" }}
                  >
                    🔥
                  </div>
                  <div className="stat-card__value">
                    {stats?.totals?.calories || 0}
                  </div>
                  <div className="stat-card__label">Calories Burned (7 days)</div>
                </div>
              </div>

              <div className="section-title">📉 7-Day Activity Charts</div>
              <ProgressBars
                logs={logs}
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
                    {logs.slice(0, 15).map((log) => (
                      <div key={log._id} className="log-row">
                        <span className="log-row__icon">📋</span>
                        <div style={{ flex: 1 }}>
                          <div className="log-row__label">
                            {log.date} · Mood: {log.mood}
                          </div>
                          <div
                            style={{
                              fontSize: "var(--text-xs)",
                              color: "var(--color-text-muted)",
                            }}
                          >
                            💧 {log.waterIntake} ml · 😴 {log.sleepHours}h · 🏋️{" "}
                            {log.workoutMinutes} min · 🔥 {log.caloriesBurned} kcal
                            {log.notes ? ` · ${log.notes}` : ""}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => handleDeleteLog(log._id)}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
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
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default Progress;
