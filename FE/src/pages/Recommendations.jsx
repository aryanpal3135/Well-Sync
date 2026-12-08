import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import api from "../api/api";
import AuthContext from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import RecommendationCard from "../components/RecommendationCard";
import {
  buildPersonalizedPlan,
  formatGoal,
  getCurrentPhase,
} from "../utils/wellnessHelpers";
import "../css/style.css";
import "../css/dashboard.css";
import "../css/responsive.css";
import "../css/react-extras.css";

function Recommendations() {
  const { token, activeProfileId, selectActiveProfile } =
    useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeProfile, setActiveProfile] = useState(null);
  const [plan, setPlan] = useState(null);
  const [activeTab, setActiveTab] = useState("diet");

  useEffect(() => {
    async function loadRecommendations() {
      try {
        setLoading(true);
        setError("");

        const headers = { Authorization: `Bearer ${token}` };
        const profilesRes = await api.get("/profiles", { headers });
        const profiles = profilesRes.data?.data || [];

        if (profiles.length === 0) {
          setActiveProfile(null);
          setPlan(null);
          return;
        }

        const chosen =
          profiles.find((p) => p._id === activeProfileId) ||
          profiles.find((p) => p.isPrimary) ||
          profiles[0];

        setActiveProfile(chosen);
        selectActiveProfile(chosen);

        const [foodsRes, exercisesRes, yogaRes, rulesRes] = await Promise.all([
          axios.get("/data/foods.json"),
          axios.get("/data/exercises.json"),
          axios.get("/data/yoga.json"),
          axios.get("/data/recommendations.json"),
        ]);

        const builtPlan = buildPersonalizedPlan(
          chosen,
          foodsRes.data,
          exercisesRes.data,
          yogaRes.data,
          rulesRes.data
        );
        setPlan(builtPlan);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to generate personalized recommendations."
        );
      } finally {
        setLoading(false);
      }
    }

    if (token) {
      loadRecommendations();
    }
  }, [token, activeProfileId]);

  const genderLabel = { men: "👨 Men", women: "👩 Women", child: "👶 Child" };
  const mealIcons = { breakfast: "🌅", lunch: "☀️", snack: "🍊", dinner: "🌙" };
  const mealLabels = {
    breakfast: "Breakfast",
    lunch: "Lunch",
    snack: "Snack",
    dinner: "Dinner",
  };

  const showCycleTab =
    activeProfile?.gender === "women" &&
    Boolean(activeProfile?.cycleData?.lastPeriodDate);

  const tabs = [
    { id: "diet", label: "🍎 Diet" },
    { id: "exercise", label: "🏋️ Exercise" },
    { id: "yoga", label: "🧘 Yoga" },
    { id: "hydration", label: "💧 Hydration" },
    { id: "sleep", label: "😴 Sleep" },
    { id: "lifestyle", label: "🌿 Lifestyle" },
  ];
  if (showCycleTab) {
    tabs.push({ id: "cycle", label: "🌸 Cycle" });
  }

  return (
    <>
      <Navbar />
      <main className="main-content">
        <div className="container">
          <div className="mb-6 flex justify-between items-center flex-wrap gap-4">
            <div>
              <h1
                style={{
                  fontFamily: "var(--font-heading)",
                  fontSize: "var(--text-2xl)",
                  fontWeight: "var(--weight-bold)",
                }}
              >
                💡 Personalized Recommendations
              </h1>
              <p className="text-muted text-sm mt-1">
                {activeProfile
                  ? `Profile: ${activeProfile.name} · ${
                      genderLabel[activeProfile.gender] || activeProfile.gender
                    } · ${formatGoal(activeProfile.goal)}`
                  : "Personalized diet, exercise, yoga, and wellness plan"}
              </p>
            </div>
            <Link to="/profile" className="btn btn--secondary btn--sm">
              ✏️ Edit Profile
            </Link>
          </div>

          {loading && (
            <div style={{ textAlign: "center", padding: "var(--space-16)" }}>
              <div className="spinner"></div>
              <p className="text-muted mt-4">
                Generating your personalized plan…
              </p>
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
                You need a wellness profile to see recommendations. Create one
                and we'll generate a fully personalized plan for you.
              </p>
              <Link to="/profile" className="btn btn--primary btn--lg">
                👤 Create My Profile
              </Link>
            </div>
          )}

          {!loading && !error && activeProfile && plan && (
            <>
              <div className="metrics-strip stagger">
                <div className="metric-pill">
                  <div className="metric-pill__value">
                    {plan.metrics.bmi || "—"}
                  </div>
                  <div className="metric-pill__label">
                    BMI
                    <br />
                    {plan.metrics.bmiClass.label}
                  </div>
                </div>
                <div className="metric-divider"></div>
                <div className="metric-pill">
                  <div className="metric-pill__value">
                    {plan.calorie.adjustedTdee}
                  </div>
                  <div className="metric-pill__label">
                    Calorie
                    <br />
                    Target (kcal)
                  </div>
                </div>
                <div className="metric-divider"></div>
                <div className="metric-pill">
                  <div className="metric-pill__value">
                    {plan.hydration.liters}L
                  </div>
                  <div className="metric-pill__label">
                    Daily
                    <br />
                    Water
                  </div>
                </div>
                <div className="metric-divider"></div>
                <div className="metric-pill">
                  <div className="metric-pill__value">{plan.sleep.label}</div>
                  <div className="metric-pill__label">
                    Recommended
                    <br />
                    Sleep
                  </div>
                </div>
                <div className="metric-divider"></div>
                <div className="metric-pill">
                  <div className="metric-pill__value">{activeProfile.age}</div>
                  <div className="metric-pill__label">
                    Age
                    <br />
                    (years)
                  </div>
                </div>
                <div className="metric-divider"></div>
                <div className="metric-pill">
                  <div className="metric-pill__value">
                    {activeProfile.weight}kg
                  </div>
                  <div className="metric-pill__label">Weight</div>
                </div>
              </div>

              <div className="tabs mb-6">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={
                      activeTab === tab.id ? "tab-btn active" : "tab-btn"
                    }
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === "diet" && (
                <div className="rec-section">
                  <div className="rec-section-title">
                    🍎 Your Personalized Meal Plan
                    <span
                      className="badge badge--primary"
                      style={{ marginLeft: "auto" }}
                    >
                      {activeProfile.dietaryPreference || "vegetarian"}
                    </span>
                  </div>

                  {Object.entries(plan.diet).map(([mealType, foods]) =>
                    foods && foods.length > 0 ? (
                      <div key={mealType} className="meal-group">
                        <div className="meal-group__title">
                          {mealIcons[mealType]} {mealLabels[mealType]}
                        </div>
                        <div className="foods-grid">
                          {foods.map((food) => (
                            <RecommendationCard
                              key={food.id}
                              item={food}
                              kind="food"
                            />
                          ))}
                        </div>
                      </div>
                    ) : null
                  )}

                  <div className="alert alert--success mt-4">
                    <span className="alert__icon">💡</span>
                    <div className="alert__body">
                      <strong>Daily Calorie Target:</strong> ~
                      {plan.calorie.adjustedTdee} kcal/day (BMR:{" "}
                      {plan.calorie.bmr} kcal, TDEE: {plan.calorie.tdee} kcal).
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "exercise" && (
                <div className="rec-section">
                  <div className="rec-section-title">
                    🏋️ Exercise Recommendations
                  </div>
                  {plan.exercise.length === 0 ? (
                    <p className="text-muted">
                      No exercise recommendations matched your profile.
                    </p>
                  ) : (
                    <div className="grid grid-auto">
                      {plan.exercise.map((ex) => (
                        <RecommendationCard
                          key={ex.id}
                          item={ex}
                          kind="exercise"
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "yoga" && (
                <div className="rec-section">
                  <div className="rec-section-title">
                    🧘 Yoga & Mindfulness Plan
                  </div>
                  {plan.yoga.length === 0 ? (
                    <p className="text-muted">
                      No yoga recommendations matched your profile.
                    </p>
                  ) : (
                    <div className="grid grid-auto">
                      {plan.yoga.map((pose) => (
                        <RecommendationCard
                          key={pose.id}
                          item={pose}
                          kind="yoga"
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "hydration" && (
                <div className="rec-section">
                  <div className="rec-section-title">💧 Hydration Plan</div>
                  <div className="hydration-card mb-6">
                    <div className="hydration-number">
                      {plan.hydration.liters}L
                    </div>
                    <div
                      style={{
                        fontSize: "var(--text-base)",
                        color: "var(--color-secondary)",
                        fontWeight: 600,
                        marginTop: "var(--space-2)",
                      }}
                    >
                      Daily Water Target
                    </div>
                    <div
                      style={{
                        fontSize: "var(--text-sm)",
                        color: "var(--color-text-secondary)",
                        marginTop: "var(--space-2)",
                      }}
                    >
                      {plan.hydration.ml.toLocaleString()} ml · approx.{" "}
                      {plan.hydration.glasses} glasses (250ml each)
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "sleep" && (
                <div className="rec-section">
                  <div className="rec-section-title">😴 Sleep & Recovery</div>
                  <div className="grid grid-2 gap-6 mb-6">
                    <div className="card text-center">
                      <div
                        style={{
                          fontSize: "3rem",
                          marginBottom: "var(--space-3)",
                        }}
                      >
                        😴
                      </div>
                      <div className="stat-card__value">{plan.sleep.label}</div>
                      <div className="text-muted text-sm mt-1">
                        Recommended Sleep Duration
                      </div>
                      <div className="text-xs text-muted mt-2">
                        Based on age {activeProfile.age}
                      </div>
                    </div>
                    <div className="card">
                      <div className="card__title mb-3">
                        🌙 Sleep Hygiene Tips
                      </div>
                      <ul
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "var(--space-2)",
                        }}
                      >
                        <li className="text-sm">
                          📵 Avoid screens 60 minutes before bedtime
                        </li>
                        <li className="text-sm">
                          🌡️ Keep bedroom cool and dark
                        </li>
                        <li className="text-sm">
                          ⏰ Maintain consistent sleep/wake times
                        </li>
                        <li className="text-sm">
                          ☕ Avoid caffeine after 2 PM
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "lifestyle" && (
                <div className="rec-section">
                  <div className="rec-section-title">
                    🌿 Lifestyle & Wellness Tips
                  </div>
                  {plan.lifestyle.length === 0 ? (
                    <p className="text-muted">No lifestyle tips available.</p>
                  ) : (
                    <div className="lifestyle-grid">
                      {plan.lifestyle.map((tip, index) => (
                        <div key={index} className="tip-card animate-fadeIn">
                          <div
                            style={{
                              fontSize: "1.1rem",
                              marginBottom: "var(--space-2)",
                            }}
                          >
                            ✨ Tip {index + 1}
                          </div>
                          {tip}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "cycle" && showCycleTab && (
                <div className="rec-section">
                  {(() => {
                    const info = getCurrentPhase(
                      activeProfile.cycleData.lastPeriodDate,
                      activeProfile.cycleData.cycleLength
                    );
                    return (
                      <>
                        <div className="rec-section-title">
                          🌸 Cycle Phase — {info.phase.label}
                        </div>
                        <div className="grid grid-2 gap-6 mb-6">
                          <div className="card">
                            <div className="card__title mb-3">
                              💡 Phase Wellness Tips
                            </div>
                            <ul
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "var(--space-2)",
                              }}
                            >
                              {info.phase.suggestions.map((t, i) => (
                                <li key={i} className="text-sm">
                                  • {t}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="card">
                            <div className="card__title mb-3">
                              🏋️ Recommended Activities
                            </div>
                            <div className="flex flex-wrap gap-2 mb-4">
                              {info.phase.activities.map((ex) => (
                                <span key={ex} className="badge badge--primary">
                                  {ex}
                                </span>
                              ))}
                            </div>
                            <div className="card__title mb-3">
                              🥗 Supportive Foods
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {info.phase.foods.map((f) => (
                                <span key={f} className="badge badge--success">
                                  {f}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <Link to="/menstrual" className="btn btn--primary">
                          🌸 Full Cycle Wellness Details →
                        </Link>
                      </>
                    );
                  })()}
                </div>
              )}

              <div className="alert alert--info mt-8">
                <span className="alert__icon">⚕️</span>
                <div className="alert__body">
                  <div className="alert__title">
                    Educational Recommendations Disclaimer
                  </div>
                  These recommendations are generated by a rule-based algorithm
                  for educational purposes and are not medical advice.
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

export default Recommendations;
