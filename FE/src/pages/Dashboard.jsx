import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import api from "../api/api";
import AuthContext from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import WellnessScoreCard from "../components/WellnessScoreCard";
import {
  buildPersonalizedPlan,
  calculateWellnessScoreFromBackendLogs,
  formatActivity,
  formatGoal,
  getCurrentPhase,
} from "../utils/wellnessHelpers";
import "../css/style.css";
import "../css/dashboard.css";
import "../css/responsive.css";
import "../css/react-extras.css";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function Dashboard() {
  const { token, activeProfileId, selectActiveProfile } =
    useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profilesList, setProfilesList] = useState([]);
  const [activeProfile, setActiveProfile] = useState(null);
  const [logs, setLogs] = useState([]);
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setLoading(true);
        setError("");

        const headers = { Authorization: `Bearer ${token}` };
        const profilesRes = await api.get("/profiles", { headers });
        const profiles = profilesRes.data?.data || [];
        setProfilesList(profiles);

        if (profiles.length === 0) {
          setActiveProfile(null);
          selectActiveProfile(null);
          return;
        }

        const chosen =
          profiles.find((p) => p._id === activeProfileId) ||
          profiles.find((p) => p.isPrimary) ||
          profiles[0];

        setActiveProfile(chosen);
        selectActiveProfile(chosen);

        const [logsRes, foodsRes, exercisesRes, yogaRes, rulesRes] =
          await Promise.all([
            api.get(`/logs?profileId=${chosen._id}`, { headers }),
            axios.get("/data/foods.json"),
            axios.get("/data/exercises.json"),
            axios.get("/data/yoga.json"),
            axios.get("/data/recommendations.json"),
          ]);

        setLogs(logsRes.data?.data || []);
        const generatedPlan = buildPersonalizedPlan(
          chosen,
          foodsRes.data,
          exercisesRes.data,
          yogaRes.data,
          rulesRes.data
        );
        setPlan(generatedPlan);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    }

    if (token) {
      fetchDashboardData();
    }
  }, [token, activeProfileId]);

  const today = new Date().toISOString().split("T")[0];
  const todayLogs = logs.filter((l) => l.date === today);
  const todayWater = todayLogs.reduce((s, l) => s + (l.waterIntake || 0), 0);
  const todaySleepEntries = todayLogs.filter((l) => (l.sleepHours || 0) > 0);
  const todaySleep =
    todaySleepEntries.length > 0
      ? todaySleepEntries[todaySleepEntries.length - 1].sleepHours
      : 0;

  function handleProfileSwitch(event) {
    const chosen = profilesList.find((p) => p._id === event.target.value);
    if (chosen) {
      selectActiveProfile(chosen);
    }
  }

  const wellnessScore = activeProfile
    ? calculateWellnessScoreFromBackendLogs(activeProfile, logs)
    : null;

  const genderLabels = { men: "👨 Men", women: "👩 Women", child: "👶 Child" };

  return (
    <>
      <Navbar />
      <main className="main-content">
        <div className="container">
          {loading && (
            <div style={{ textAlign: "center", padding: "var(--space-16)" }}>
              <div className="spinner"></div>
              <p className="text-muted mt-4">Loading your wellness dashboard…</p>
            </div>
          )}

          {error && (
            <div className="alert alert--danger mb-6">
              <span className="alert__icon">⚠</span>
              <div className="alert__body">{error}</div>
            </div>
          )}

          {!loading && !error && !activeProfile && (
            <div className="card text-center" style={{ padding: "var(--space-12)" }}>
              <div className="no-profile-icon">👤</div>
              <h2 className="no-profile-title">No Profile Found</h2>
              <p className="no-profile-msg">
                You haven't created a wellness profile yet. Create one to unlock
                your personalized dashboard, recommendations, and progress tracking.
              </p>
              <Link to="/profile" className="btn btn--primary btn--lg">
                👤 Create My Profile
              </Link>
            </div>
          )}

          {!loading && !error && activeProfile && plan && (
            <>
              <div className="dashboard-header mb-6">
                <div>
                  <div className="dashboard-header__greeting">
                    {getGreeting()}, {activeProfile.name.split(" ")[0]} 👋
                  </div>
                  <div className="dashboard-header__sub">
                    Here's your personalized wellness summary for today.
                  </div>
                  <div className="mt-2 flex items-center gap-3 flex-wrap">
                    <span className="badge badge--primary">
                      {genderLabels[activeProfile.gender] || activeProfile.gender}
                    </span>
                    <span className="badge badge--muted">
                      🎯 {formatGoal(activeProfile.goal)}
                    </span>
                    <span className="badge badge--muted">
                      🏃 {formatActivity(activeProfile.activityLevel)}
                    </span>
                    {activeProfile.dietaryPreference && (
                      <span className="badge badge--muted">
                        🥗 {activeProfile.dietaryPreference}
                      </span>
                    )}
                  </div>
                </div>
                <div className="dashboard-header__actions">
                  {profilesList.length > 1 && (
                    <select
                      className="form-select"
                      style={{ width: "auto", minWidth: "150px" }}
                      value={activeProfile._id}
                      onChange={handleProfileSwitch}
                      aria-label="Switch active profile"
                    >
                      {profilesList.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.gender === "men" ? "👨" : p.gender === "women" ? "👩" : "👶"}{" "}
                          {p.name}
                        </option>
                      ))}
                    </select>
                  )}
                  <Link to="/recommendations" className="btn btn--primary btn--sm">
                    💡 View Full Plan
                  </Link>
                  <Link to="/profile" className="btn btn--secondary btn--sm">
                    👤 Edit Profile
                  </Link>
                </div>
              </div>

              <div className="dashboard-grid">
                <div className="dashboard-main">
                  <div>
                    <div className="section-title">📊 Today's Metrics</div>
                    <div className="stat-cards-grid stagger">
                      <div className="stat-card animate-fadeIn">
                        <div
                          className="stat-card__icon"
                          style={{ background: "var(--color-primary-light)" }}
                        >
                          💧
                        </div>
                        <div className="stat-card__value">
                          {todayWater}{" "}
                          <span style={{ fontSize: "var(--text-sm)", fontWeight: 400 }}>
                            / {plan.hydration.ml} ml
                          </span>
                        </div>
                        <div className="stat-card__label">Hydration Today</div>
                        <div className="progress-bar progress-bar--sm mt-2">
                          <div
                            className="progress-bar__fill"
                            style={{
                              width: `${Math.min(
                                100,
                                (todayWater / plan.hydration.ml) * 100
                              )}%`,
                            }}
                          ></div>
                        </div>
                      </div>

                      <div className="stat-card animate-fadeIn">
                        <div
                          className="stat-card__icon"
                          style={{ background: "var(--color-secondary-light)" }}
                        >
                          😴
                        </div>
                        <div className="stat-card__value">
                          {todaySleep || "—"}{" "}
                          <span style={{ fontSize: "var(--text-sm)", fontWeight: 400 }}>
                            / {plan.sleep.min} hrs
                          </span>
                        </div>
                        <div className="stat-card__label">Sleep Last Night</div>
                        <div className="progress-bar progress-bar--sm mt-2">
                          <div
                            className="progress-bar__fill"
                            style={{
                              width: `${Math.min(
                                100,
                                (todaySleep / plan.sleep.min) * 100
                              )}%`,
                              background: "var(--color-secondary)",
                            }}
                          ></div>
                        </div>
                      </div>

                      <div className="stat-card animate-fadeIn">
                        <div
                          className="stat-card__icon"
                          style={{ background: "var(--color-accent-child-light)" }}
                        >
                          🔥
                        </div>
                        <div className="stat-card__value">
                          {plan.calorie.adjustedTdee}
                        </div>
                        <div className="stat-card__label">Daily Calorie Target</div>
                        <div
                          style={{
                            fontSize: "var(--text-xs)",
                            color: "var(--color-text-muted)",
                            marginTop: "var(--space-1)",
                          }}
                        >
                          BMR: {plan.calorie.bmr} kcal
                        </div>
                      </div>

                      <div className="stat-card animate-fadeIn">
                        <div
                          className="stat-card__icon"
                          style={{ background: "var(--color-success-light)" }}
                        >
                          📊
                        </div>
                        <div className="stat-card__value">
                          {plan.metrics.bmi || "—"}
                        </div>
                        <div className="stat-card__label">BMI</div>
                        <div style={{ marginTop: "var(--space-1)" }}>
                          <span
                            className={`badge badge--${
                              plan.metrics.bmiClass.color === "success"
                                ? "primary"
                                : plan.metrics.bmiClass.color === "warning"
                                ? "warning"
                                : "danger"
                            }`}
                            style={{ fontSize: "10px" }}
                          >
                            {plan.metrics.bmiClass.label}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="section-title">
                      📅 Today's Plan
                      <Link to="/recommendations">View All →</Link>
                    </div>
                    <div className="plan-grid stagger">
                      <div className="plan-card animate-fadeIn">
                        <div className="plan-card__icon">🍎</div>
                        <div className="plan-card__title">Diet</div>
                        {plan.diet.breakfast?.[0] && (
                          <div className="rec-mini">
                            🌅 <strong>Breakfast:</strong>{" "}
                            {plan.diet.breakfast[0].name}
                          </div>
                        )}
                        {plan.diet.lunch?.[0] && (
                          <div className="rec-mini">
                            ☀️ <strong>Lunch:</strong> {plan.diet.lunch[0].name}
                          </div>
                        )}
                        <Link
                          to="/recommendations#diet"
                          className="btn btn--outline-primary btn--sm mt-2"
                        >
                          Full Diet Plan →
                        </Link>
                      </div>

                      <div className="plan-card animate-fadeIn">
                        <div className="plan-card__icon">🏋️</div>
                        <div className="plan-card__title">Exercise</div>
                        {plan.exercise?.[0] ? (
                          <>
                            <div className="rec-mini">
                              🏋️ <strong>{plan.exercise[0].name}</strong>
                            </div>
                            <div className="text-sm text-muted">
                              {plan.exercise[0].duration} min ·{" "}
                              {plan.exercise[0].intensity} intensity ·{" "}
                              {plan.exercise[0].frequency}
                            </div>
                          </>
                        ) : (
                          <p className="text-sm text-muted">
                            No exercise item available.
                          </p>
                        )}
                        <Link
                          to="/recommendations#exercise"
                          className="btn btn--outline-primary btn--sm mt-2"
                        >
                          Full Exercise Plan →
                        </Link>
                      </div>

                      <div className="plan-card animate-fadeIn">
                        <div className="plan-card__icon">🧘</div>
                        <div className="plan-card__title">Yoga</div>
                        {plan.yoga?.[0] ? (
                          <>
                            <div className="rec-mini">
                              🧘 <strong>{plan.yoga[0].name}</strong>
                            </div>
                            <div className="text-sm text-muted">
                              {plan.yoga[0].difficulty} ·{" "}
                              {Math.ceil(plan.yoga[0].duration / 60)} min
                            </div>
                          </>
                        ) : (
                          <p className="text-sm text-muted">
                            No yoga pose available.
                          </p>
                        )}
                        <Link
                          to="/recommendations#yoga"
                          className="btn btn--outline-primary btn--sm mt-2"
                        >
                          Full Yoga Plan →
                        </Link>
                      </div>
                    </div>
                  </div>

                  {activeProfile.gender === "women" &&
                    activeProfile.cycleData?.lastPeriodDate && (
                      <div className="dashboard-section">
                        <div className="section-title">🌸 Cycle Wellness</div>
                        <div className="card">
                          {(() => {
                            const info = getCurrentPhase(
                              activeProfile.cycleData.lastPeriodDate,
                              activeProfile.cycleData.cycleLength
                            );
                            return (
                              <>
                                <div className="flex items-center gap-4">
                                  <div style={{ fontSize: "2.5rem" }}>
                                    {info.phase.emoji}
                                  </div>
                                  <div>
                                    <div
                                      style={{
                                        fontWeight: 600,
                                        color: "var(--color-accent-women)",
                                      }}
                                    >
                                      {info.phase.label}
                                    </div>
                                    <div className="text-sm">{info.phase.note}</div>
                                    <div className="flex gap-3 mt-2">
                                      <span className="badge badge--women">
                                        Day {info.dayOfCycle} of cycle
                                      </span>
                                      {info.daysToNext > 0 && (
                                        <span className="badge badge--muted">
                                          Next period ~{info.daysToNext} days
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <Link
                                  to="/menstrual"
                                  className="btn btn--outline-primary btn--sm mt-3"
                                  style={{
                                    borderColor: "var(--color-accent-women)",
                                    color: "var(--color-accent-women)",
                                  }}
                                >
                                  🌸 View Cycle Details →
                                </Link>
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    )}

                  {plan.lifestyle?.length > 0 && (
                    <div className="alert alert--success">
                      <span className="alert__icon">💡</span>
                      <div className="alert__body">
                        <div className="alert__title">Today's Wellness Tip</div>
                        {plan.lifestyle[new Date().getDay() % plan.lifestyle.length]}
                      </div>
                    </div>
                  )}
                </div>

                <div className="dashboard-aside">
                  <WellnessScoreCard score={wellnessScore} />
                </div>
              </div>

              <div className="alert alert--info mt-8">
                <span className="alert__icon">⚕️</span>
                <div className="alert__body">
                  <div className="alert__title">Wellness Disclaimer</div>
                  WellSync provides personalized wellness and educational
                  recommendations. It is not a substitute for professional
                  medical advice.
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

export default Dashboard;
