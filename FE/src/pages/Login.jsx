import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/api";
import AuthContext from "../context/AuthContext";
import "../css/style.css";
import "../css/auth.css";
import "../css/responsive.css";

function Login() {
  const { token, loginSession, selectActiveProfile } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const registeredSuccess = searchParams.get("registered") === "true";
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      navigate("/dashboard");
    }
  }, [token, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedEmail = email.trim();
    let valid = true;

    if (!trimmedEmail) {
      setEmailError("Email address is required.");
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError("Please enter a valid email address.");
      valid = false;
    } else {
      setEmailError("");
    }

    if (!password) {
      setPasswordError("Password is required.");
      valid = false;
    } else {
      setPasswordError("");
    }

    if (!valid) return;

    try {
      setLoading(true);
      setApiError("");

      const response = await api.post("/auth/login", {
        email: trimmedEmail,
        password,
      });

      const { token: jwtToken, user } = response.data;
      loginSession(jwtToken, user);

      // Check existing profiles so we route to dashboard or profile creation
      const profilesRes = await api.get("/profiles", {
        headers: { Authorization: `Bearer ${jwtToken}` },
      });
      const profiles = profilesRes.data?.data || [];

      if (profiles.length > 0) {
        const primary = profiles.find((p) => p.isPrimary) || profiles[0];
        selectActiveProfile(primary);
        navigate("/dashboard");
      } else {
        selectActiveProfile(null);
        navigate("/profile");
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Unable to log in. Please verify your server is running and credentials are correct.";
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-panel--brand">
        <div className="deco-shape deco-shape-1"></div>
        <div className="deco-shape deco-shape-2"></div>
        <div className="auth-brand">
          <div className="auth-brand__logo">
            <div className="auth-brand__logo-icon">🌿</div>
            <span className="auth-brand__logo-text">WellSync</span>
          </div>
          <h2 className="auth-brand__headline">
            Welcome Back to Your Wellness Journey
          </h2>
          <p className="auth-brand__tagline">
            Your personalized health dashboard is waiting — check your progress,
            view recommendations, and stay on track.
          </p>
          <div className="auth-brand__features">
            <div className="auth-brand__feature">
              <div className="auth-brand__feature-icon">📊</div>
              <span>Track your wellness score progress</span>
            </div>
            <div className="auth-brand__feature">
              <div className="auth-brand__feature-icon">🎯</div>
              <span>Stay on top of your daily goals</span>
            </div>
            <div className="auth-brand__feature">
              <div className="auth-brand__feature-icon">🔄</div>
              <span>Updated recommendations over time</span>
            </div>
            <div className="auth-brand__feature">
              <div className="auth-brand__feature-icon">👨‍👩‍👧</div>
              <span>Manage profiles for your whole family</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-panel--form">
        <div className="auth-form-wrapper animate-fadeIn">
          <div className="auth-form-header">
            <h1>Welcome back</h1>
            <p>Log in to access your personalized wellness plan.</p>
          </div>

          {registeredSuccess && (
            <div className="alert alert--success mb-4">
              <span className="alert__icon">✓</span>
              <div className="alert__body">
                Account created successfully! Please log in to continue.
              </div>
            </div>
          )}

          {apiError && (
            <div className="alert alert--danger mb-4">
              <span className="alert__icon">⚠</span>
              <div className="alert__body">{apiError}</div>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address <span className="required">*</span>
              </label>
              <input
                className={
                  emailError ? "form-input form-input--error" : "form-input"
                }
                type="email"
                id="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {emailError && <span className="form-error">⚠ {emailError}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password <span className="required">*</span>
              </label>
              <input
                className={
                  passwordError ? "form-input form-input--error" : "form-input"
                }
                type="password"
                id="password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {passwordError && (
                <span className="form-error">⚠ {passwordError}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--full btn--lg"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Log In to WellSync"}
            </button>
          </form>

          <p className="auth-footer-link mt-6">
            Don't have an account? <Link to="/signup">Sign Up Free →</Link>
          </p>

          <div style={{ marginTop: "var(--space-6)" }}>
            <Link to="/" className="btn btn--ghost btn--full btn--sm">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
