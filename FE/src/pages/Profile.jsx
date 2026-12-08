import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import AuthContext from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProfileCard from "../components/ProfileCard";
import { calculateBMI, classifyBMI } from "../utils/wellnessHelpers";
import "../css/style.css";
import "../css/dashboard.css";
import "../css/responsive.css";
import "../css/react-extras.css";

const PROFILE_TYPES = [
  {
    type: "men",
    label: "Men",
    emoji: "👨",
    desc: "Strength, fitness, weight management, and general wellness plans for men.",
    goalOptions: [
      { value: "general_wellness", label: "🌿 General Wellness" },
      { value: "weight_management", label: "⚖️ Weight Management" },
      { value: "fitness", label: "🏃 Fitness & Cardio" },
      { value: "strength", label: "💪 Strength & Muscle" },
    ],
  },
  {
    type: "women",
    label: "Women",
    emoji: "👩",
    desc: "Balanced wellness including optional menstrual cycle tracking for women.",
    goalOptions: [
      { value: "general_wellness", label: "🌿 General Wellness" },
      { value: "weight_management", label: "⚖️ Weight Management" },
      { value: "fitness", label: "🏃 Fitness & Cardio" },
      { value: "strength", label: "💪 Strength & Toning" },
      { value: "flexibility", label: "🧘 Flexibility & Yoga" },
    ],
  },
  {
    type: "child",
    label: "Children",
    emoji: "👶",
    desc: "Healthy development-focused recommendations for children ages 3–17.",
    goalOptions: [
      { value: "general_wellness", label: "🌱 Healthy Growth & Wellness" },
      { value: "fitness", label: "🏃 Active & Energetic" },
    ],
  },
];

const SYMPTOM_LIST = [
  "Cramps",
  "Bloating",
  "Fatigue",
  "Mood changes",
  "Headache",
  "Backache",
];

function Profile() {
  const { token, user, activeProfileId, selectActiveProfile } =
    useContext(AuthContext);
  const navigate = useNavigate();

  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  // Form state
  const [selectedType, setSelectedType] = useState("");
  const [editingId, setEditingId] = useState("");
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("self");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [activityLevel, setActivityLevel] = useState("");
  const [goals, setGoals] = useState([]);
  const [dietaryPreference, setDietaryPreference] = useState("vegetarian");
  const [allergiesRaw, setAllergiesRaw] = useState("");

  // Optional women's cycle form fields
  const [includeCycle, setIncludeCycle] = useState(false);
  const [lastPeriodDate, setLastPeriodDate] = useState("");
  const [cycleLength, setCycleLength] = useState("28");
  const [symptoms, setSymptoms] = useState([]);
  const [mood, setMood] = useState("");
  const [energyLevel, setEnergyLevel] = useState("");

  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function loadProfiles() {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/profiles", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfiles(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load profiles.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      loadProfiles();
    }
  }, [token]);

  function resetForm() {
    setSelectedType("");
    setEditingId("");
    setName("");
    setRelation("self");
    setAge("");
    setHeight("");
    setWeight("");
    setActivityLevel("");
    setGoals([]);
    setDietaryPreference("vegetarian");
    setAllergiesRaw("");
    setIncludeCycle(false);
    setLastPeriodDate("");
    setCycleLength("28");
    setSymptoms([]);
    setMood("");
    setEnergyLevel("");
    setFormErrors({});
  }

  function handleSelectType(type) {
    setSelectedType(type);
    setEditingId("");
    setFormErrors({});
    setStatusMessage("");
  }

  function handleGoalToggle(goalVal) {
    setGoals((prev) =>
      prev.includes(goalVal)
        ? prev.filter((g) => g !== goalVal)
        : [...prev, goalVal]
    );
  }

  function handleSymptomToggle(symVal) {
    setSymptoms((prev) =>
      prev.includes(symVal)
        ? prev.filter((s) => s !== symVal)
        : [...prev, symVal]
    );
  }

  function handleEditProfile(profile) {
    setSelectedType(profile.gender || "men");
    setEditingId(profile._id);
    setName(profile.name || "");
    setRelation(profile.relation || "self");
    setAge(String(profile.age || ""));
    setHeight(String(profile.height || ""));
    setWeight(String(profile.weight || ""));
    setActivityLevel(profile.activityLevel || "");
    setGoals(
      profile.goals && profile.goals.length > 0
        ? profile.goals
        : profile.goal
        ? [profile.goal]
        : []
    );
    setDietaryPreference(profile.dietaryPreference || "vegetarian");
    setAllergiesRaw((profile.allergies || []).join(", "));

    if (profile.gender === "women" && profile.cycleData) {
      setIncludeCycle(true);
      setLastPeriodDate(profile.cycleData.lastPeriodDate || "");
      setCycleLength(String(profile.cycleData.cycleLength || 28));
      setSymptoms(profile.cycleData.symptoms || []);
      setMood(profile.cycleData.mood || "");
      setEnergyLevel(profile.cycleData.energyLevel || "");
    } else {
      setIncludeCycle(false);
      setLastPeriodDate("");
      setCycleLength("28");
      setSymptoms([]);
      setMood("");
      setEnergyLevel("");
    }
    setFormErrors({});
    setStatusMessage("");
  }

  function handleUseProfile(profile) {
    selectActiveProfile(profile);
    navigate("/recommendations");
  }

  async function handleDeleteProfile(profileId) {
    try {
      setError("");
      await api.delete(`/profiles/${profileId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const remaining = profiles.filter((p) => p._id !== profileId);
      setProfiles(remaining);
      if (activeProfileId === profileId) {
        selectActiveProfile(remaining[0] || null);
      }
      if (editingId === profileId) {
        resetForm();
      }
      setStatusMessage("Profile deleted.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete profile.");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    const parsedAge = parseInt(age, 10);
    const parsedHeight = parseFloat(height);
    const parsedWeight = parseFloat(weight);

    if (!name.trim()) nextErrors.name = "Please enter a name.";
    if (!parsedAge || parsedAge < 1 || parsedAge > 120) {
      nextErrors.age = "Please enter a valid age.";
    }
    if (!parsedHeight || parsedHeight < 50) {
      nextErrors.height = "Please enter a valid height (cm).";
    }
    if (!parsedWeight || parsedWeight < 10) {
      nextErrors.weight = "Please enter a valid weight (kg).";
    }
    if (!activityLevel) {
      nextErrors.activityLevel = "Please select an activity level.";
    }
    if (goals.length === 0) {
      nextErrors.goals = "Please select at least one health goal.";
    }
    if (selectedType !== "child" && !dietaryPreference) {
      nextErrors.dietaryPreference = "Please select a diet preference.";
    }

    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const allergies = allergiesRaw
      .split(",")
      .map((a) => a.trim().toLowerCase())
      .filter(Boolean);

    const cycleData =
      selectedType === "women" && includeCycle
        ? {
            lastPeriodDate,
            cycleLength: parseInt(cycleLength, 10) || 28,
            symptoms,
            mood,
            energyLevel,
          }
        : null;

    const payload = {
      name: name.trim(),
      relation: relation.trim() || "self",
      age: parsedAge,
      gender: selectedType,
      height: parsedHeight,
      weight: parsedWeight,
      activityLevel,
      goal: goals[0],
      goals,
      dietaryPreference: dietaryPreference || "vegetarian",
      allergies,
      cycleData,
    };

    try {
      setSaving(true);
      setError("");
      const headers = { Authorization: `Bearer ${token}` };

      let savedProfile;
      if (editingId) {
        const res = await api.put(`/profiles/${editingId}`, payload, {
          headers,
        });
        savedProfile = res.data?.data;
      } else {
        const res = await api.post("/profiles", payload, { headers });
        savedProfile = res.data?.data;
      }

      if (savedProfile && cycleData && cycleData.lastPeriodDate) {
        await api.post(
          "/cycle",
          {
            profileId: savedProfile._id,
            startDate: cycleData.lastPeriodDate,
            cycleLength: cycleData.cycleLength,
            symptoms: cycleData.symptoms,
          },
          { headers }
        );
      }

      if (savedProfile) {
        selectActiveProfile(savedProfile);
      }

      await loadProfiles();
      resetForm();
      navigate("/recommendations");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  const activeConfig = PROFILE_TYPES.find((t) => t.type === selectedType);
  const bmiPreview = calculateBMI(weight, height);
  const bmiInfo = classifyBMI(bmiPreview);

  return (
    <>
      <Navbar />
      <main className="main-content">
        <div className="container">
          <div className="mb-8">
            <h1
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "var(--text-2xl)",
                fontWeight: "var(--weight-bold)",
              }}
            >
              👤 Family Wellness Profiles
            </h1>
            <p
              style={{
                color: "var(--color-text-secondary)",
                marginTop: "var(--space-2)",
              }}
            >
              Hi <strong>{user?.name ? user.name.split(" ")[0] : "there"}</strong>
              ! Select a profile type below or manage existing family profiles.
            </p>
          </div>

          {statusMessage && (
            <div className="alert alert--success mb-6">
              <span className="alert__icon">✓</span>
              <div className="alert__body">{statusMessage}</div>
            </div>
          )}

          {error && (
            <div className="alert alert--danger mb-6">
              <span className="alert__icon">⚠</span>
              <div className="alert__body">{error}</div>
            </div>
          )}

          <div className="card mb-8">
            <div className="card__header">
              <div>
                <h2 className="card__title">Who are you creating a plan for?</h2>
                <p className="card__subtitle">
                  Choose a profile type — each has uniquely tailored
                  recommendations.
                </p>
              </div>
            </div>
            <div className="type-selector-grid stagger">
              {PROFILE_TYPES.map((item) => (
                <div
                  key={item.type}
                  className={
                    selectedType === item.type
                      ? `type-card type-card--${item.type} selected`
                      : `type-card type-card--${item.type}`
                  }
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectType(item.type)}
                >
                  <span className="type-card__emoji">{item.emoji}</span>
                  <h3 className="type-card__title">{item.label}</h3>
                  <p className="type-card__desc">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {activeConfig && (
            <div className="card animate-slideDown mb-8">
              <div className="card__header">
                <div>
                  <h2 className="card__title">
                    {activeConfig.emoji} {editingId ? "Edit" : "Create"}{" "}
                    {activeConfig.label}'s Wellness Profile
                  </h2>
                  <p className="card__subtitle">
                    Fill in your details to generate a personalized plan
                  </p>
                </div>
                <span className="badge badge--primary">{activeConfig.label}</span>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-section-title">📋 Basic Information</div>

                <div className="grid grid-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="pf-name">
                      {selectedType === "child" ? "Child's Name" : "Name"}{" "}
                      <span className="required">*</span>
                    </label>
                    <input
                      className={
                        formErrors.name
                          ? "form-input form-input--error"
                          : "form-input"
                      }
                      type="text"
                      id="pf-name"
                      placeholder="Enter name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    {formErrors.name && (
                      <span className="form-error">⚠ {formErrors.name}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="pf-relation">
                      Relation
                    </label>
                    <input
                      className="form-input"
                      type="text"
                      id="pf-relation"
                      placeholder="self, sister, son, parent..."
                      value={relation}
                      onChange={(e) => setRelation(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-3 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="pf-age">
                      Age <span className="required">*</span>
                    </label>
                    <input
                      className={
                        formErrors.age
                          ? "form-input form-input--error"
                          : "form-input"
                      }
                      type="number"
                      id="pf-age"
                      placeholder={selectedType === "child" ? "3–17" : "18–80"}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                    />
                    {formErrors.age && (
                      <span className="form-error">⚠ {formErrors.age}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="pf-height">
                      Height (cm) <span className="required">*</span>
                    </label>
                    <input
                      className={
                        formErrors.height
                          ? "form-input form-input--error"
                          : "form-input"
                      }
                      type="number"
                      id="pf-height"
                      placeholder="e.g., 165"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                    />
                    {formErrors.height && (
                      <span className="form-error">⚠ {formErrors.height}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="pf-weight">
                      Weight (kg) <span className="required">*</span>
                    </label>
                    <input
                      className={
                        formErrors.weight
                          ? "form-input form-input--error"
                          : "form-input"
                      }
                      type="number"
                      id="pf-weight"
                      placeholder="e.g., 65"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                    />
                    {formErrors.weight && (
                      <span className="form-error">⚠ {formErrors.weight}</span>
                    )}
                  </div>
                </div>

                {bmiPreview !== null && (
                  <div
                    className={
                      bmiInfo.color === "success"
                        ? "alert alert--success mb-4"
                        : "alert alert--warning mb-4"
                    }
                  >
                    <span className="alert__icon">📊</span>
                    <div className="alert__body">
                      Your estimated BMI is <strong>{bmiPreview}</strong> (
                      {bmiInfo.label})
                    </div>
                  </div>
                )}

                <div className="form-section-title">🏃 Lifestyle</div>
                <div className="form-group">
                  <label className="form-label" htmlFor="pf-activity">
                    Activity Level <span className="required">*</span>
                  </label>
                  <select
                    className={
                      formErrors.activityLevel
                        ? "form-select form-input--error"
                        : "form-select"
                    }
                    id="pf-activity"
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(e.target.value)}
                  >
                    <option value="">Select your typical activity level</option>
                    <option value="sedentary">
                      Sedentary – mostly sitting, desk job
                    </option>
                    <option value="lightly_active">
                      Lightly Active – light exercise 1–3 days/week
                    </option>
                    <option value="moderately_active">
                      Moderately Active – exercise 3–5 days/week
                    </option>
                    <option value="very_active">
                      Very Active – intense exercise 6–7 days/week
                    </option>
                  </select>
                  {formErrors.activityLevel && (
                    <span className="form-error">
                      ⚠ {formErrors.activityLevel}
                    </span>
                  )}
                </div>

                <div className="form-section-title">🎯 Health Goal</div>
                <div className="form-group">
                  <label className="form-label">
                    What are your health goals?{" "}
                    <span className="required">*</span>
                  </label>
                  <div className="goal-options">
                    {activeConfig.goalOptions.map((g) => {
                      const isChecked = goals.includes(g.value);
                      return (
                        <label
                          key={g.value}
                          className="goal-option-label"
                          htmlFor={`goal-${g.value}`}
                        >
                          <input
                            type="checkbox"
                            id={`goal-${g.value}`}
                            className="goal-checkbox"
                            checked={isChecked}
                            onChange={() => handleGoalToggle(g.value)}
                          />
                          <span
                            className={
                              isChecked
                                ? "goal-option-btn selected"
                                : "goal-option-btn"
                            }
                          >
                            {g.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {formErrors.goals && (
                    <span className="form-error">⚠ {formErrors.goals}</span>
                  )}
                </div>

                <div className="form-section-title">🥗 Diet Preference</div>
                <div className="grid grid-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="pf-diet">
                      Diet Type
                    </label>
                    <select
                      className="form-select"
                      id="pf-diet"
                      value={dietaryPreference}
                      onChange={(e) => setDietaryPreference(e.target.value)}
                    >
                      <option value="vegetarian">🥦 Vegetarian</option>
                      <option value="vegan">🌱 Vegan</option>
                      <option value="non-vegetarian">🍗 Non-Vegetarian</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="pf-allergies">
                      Food Allergies (comma-separated)
                    </label>
                    <input
                      className="form-input"
                      type="text"
                      id="pf-allergies"
                      placeholder="e.g., nuts, gluten, dairy"
                      value={allergiesRaw}
                      onChange={(e) => setAllergiesRaw(e.target.value)}
                    />
                  </div>
                </div>

                {selectedType === "women" && (
                  <>
                    <div className="form-section-title">
                      🌸 Menstrual Wellness (Optional)
                    </div>
                    <label className="form-check mb-4">
                      <input
                        type="checkbox"
                        className="form-check__input"
                        checked={includeCycle}
                        onChange={(e) => setIncludeCycle(e.target.checked)}
                      />
                      <span className="form-check__label">
                        Include menstrual cycle wellness tracking
                      </span>
                    </label>

                    {includeCycle && (
                      <div>
                        <div className="grid grid-2 gap-4">
                          <div className="form-group">
                            <label
                              className="form-label"
                              htmlFor="pf-last-period"
                            >
                              Last Period Date
                            </label>
                            <input
                              className="form-input"
                              type="date"
                              id="pf-last-period"
                              value={lastPeriodDate}
                              onChange={(e) =>
                                setLastPeriodDate(e.target.value)
                              }
                            />
                          </div>
                          <div className="form-group">
                            <label
                              className="form-label"
                              htmlFor="pf-cycle-length"
                            >
                              Average Cycle Length (days)
                            </label>
                            <input
                              className="form-input"
                              type="number"
                              id="pf-cycle-length"
                              value={cycleLength}
                              onChange={(e) => setCycleLength(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="form-group">
                          <label className="form-label">Current Symptoms</label>
                          <div className="symptom-checkboxes">
                            {SYMPTOM_LIST.map((sym) => {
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

                        <div className="grid grid-2 gap-4">
                          <div className="form-group">
                            <label className="form-label" htmlFor="pf-mood">
                              Current Mood
                            </label>
                            <select
                              className="form-select"
                              id="pf-mood"
                              value={mood}
                              onChange={(e) => setMood(e.target.value)}
                            >
                              <option value="">Select mood</option>
                              <option value="great">😊 Great</option>
                              <option value="good">🙂 Good</option>
                              <option value="neutral">😐 Neutral</option>
                              <option value="low">😔 Low</option>
                            </select>
                          </div>
                          <div className="form-group">
                            <label className="form-label" htmlFor="pf-energy">
                              Energy Level
                            </label>
                            <select
                              className="form-select"
                              id="pf-energy"
                              value={energyLevel}
                              onChange={(e) => setEnergyLevel(e.target.value)}
                            >
                              <option value="">Select energy</option>
                              <option value="high">⚡ High</option>
                              <option value="moderate">🔋 Moderate</option>
                              <option value="low">🪫 Low</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                <div
                  style={{
                    marginTop: "var(--space-6)",
                    display: "flex",
                    gap: "var(--space-4)",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    type="submit"
                    className="btn btn--primary btn--lg"
                    style={{ flex: 1, minWidth: "200px" }}
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                      ? "💾 Update Profile"
                      : "💾 Save Profile & Get Recommendations"}
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary btn--lg"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {loading && (
            <div style={{ textAlign: "center", padding: "var(--space-8)" }}>
              <div className="spinner"></div>
              <p className="text-muted mt-3">Loading saved profiles…</p>
            </div>
          )}

          {!loading && !error && profiles.length === 0 && (
            <div className="alert alert--info mt-4">
              <span className="alert__icon">👤</span>
              <div className="alert__body">
                <div className="alert__title">No profiles yet</div>
                Select a profile type above and fill in the form to create your
                first wellness profile.
              </div>
            </div>
          )}

          {!loading && !error && profiles.length > 0 && (
            <div className="card mt-6">
              <div className="card__header">
                <h3 className="card__title">Your Profiles</h3>
                <span className="badge badge--muted">
                  {profiles.length} profile{profiles.length > 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex flex-col gap-3">
                {profiles.map((p) => (
                  <ProfileCard
                    key={p._id}
                    profile={p}
                    isActive={p._id === activeProfileId}
                    onSelect={handleUseProfile}
                    onEdit={handleEditProfile}
                    onDelete={handleDeleteProfile}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default Profile;
