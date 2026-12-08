import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import AuthContext from "../context/AuthContext";
import "../css/style.css";
import "../css/auth.css";
import "../css/responsive.css";

function Signup() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      navigate("/dashboard");
    }
  }, [token, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    if (!name.trim()) {
      nextErrors.name = "Full name is required.";
    }
    if (!email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }
    if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    if (!terms) {
      nextErrors.terms = "Please accept the wellness disclaimer to continue.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      setLoading(true);
      setApiError("");

      await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim(),
        password,
      });

      const emailParam = encodeURIComponent(email.trim());
      navigate(`/login?registered=true&email=${emailParam}`);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Registration failed. Please verify the backend server is running.";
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
            Start Your
            <br />
            Wellness Journey
          </h2>
          <p className="auth-brand__tagline">
            Create your free account in under 2 minutes and get a personalized
            health plan built just for you.
          </p>
          <div className="auth-brand__features">
            <div className="auth-brand__feature">
              <div className="auth-brand__feature-icon">🍎</div>
              <span>Personalized diet & meal plans</span>
            </div>
            <div className="auth-brand__feature">
              <div className="auth-brand__feature-icon">🏋️</div>
              <span>Goal-based exercise recommendations</span>
            </div>
            <div className="auth-brand__feature">
              <div className="auth-brand__feature-icon">🧘</div>
              <span>Yoga & wellness for every profile</span>
            </div>
            <div className="auth-brand__feature">
              <div className="auth-brand__feature-icon">📊</div>
              <span>Progress tracking & wellness score</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-panel--form">
        <div className="auth-form-wrapper animate-fadeIn">
          <div className="auth-form-header">
            <h1>Create your account</h1>
            <p>Join WellSync — your personalized health companion.</p>
          </div>

          {apiError && (
            <div className="alert alert--danger mb-4">
              <span className="alert__icon">⚠</span>
              <div className="alert__body">{apiError}</div>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="name">
                Full Name <span className="required">*</span>
              </label>
              <input
                className={
                  errors.name ? "form-input form-input--error" : "form-input"
                }
                type="text"
                id="name"
                placeholder="e.g., Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {errors.name && (
                <span className="form-error">⚠ {errors.name}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address <span className="required">*</span>
              </label>
              <input
                className={
                  errors.email ? "form-input form-input--error" : "form-input"
                }
                type="email"
                id="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && (
                <span className="form-error">⚠ {errors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password <span className="required">*</span>
              </label>
              <input
                className={
                  errors.password ? "form-input form-input--error" : "form-input"
                }
                type="password"
                id="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {errors.password && (
                <span className="form-error">⚠ {errors.password}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirm-password">
                Confirm Password <span className="required">*</span>
              </label>
              <input
                className={
                  errors.confirmPassword
                    ? "form-input form-input--error"
                    : "form-input"
                }
                type="password"
                id="confirm-password"
                placeholder="Repeat your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {errors.confirmPassword && (
                <span className="form-error">⚠ {errors.confirmPassword}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-check">
                <input
                  type="checkbox"
                  className="form-check__input"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                />
                <span className="form-check__label">
                  I understand that WellSync provides general wellness
                  information only and is not a substitute for professional
                  medical advice.
                </span>
              </label>
              {errors.terms && (
                <span className="form-error">⚠ {errors.terms}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--full btn--lg"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="auth-footer-link mt-6">
            Already have an account? <Link to="/login">Log In →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
