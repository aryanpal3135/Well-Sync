import { useContext, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import "../css/style.css";
import "../css/auth.css";
import "../css/responsive.css";
import "../css/react-extras.css";

const FEATURES = [
  {
    id: "diet",
    icon: "🍎",
    title: "Personalized Diet",
    desc: "Meal plans tailored to your dietary preference, goals, and nutritional needs.",
  },
  {
    id: "exercise",
    icon: "🏋️",
    title: "Smart Exercise Plans",
    desc: "Workout recommendations matched to your fitness level, goals, and age.",
  },
  {
    id: "yoga",
    icon: "🧘",
    title: "Yoga & Flexibility",
    desc: "Guided yoga sequences for relaxation, strength, and flexibility goals.",
  },
  {
    id: "hydration",
    icon: "💧",
    title: "Hydration Tracking",
    desc: "Daily water intake targets calculated for your body weight and activity level.",
  },
  {
    id: "sleep",
    icon: "😴",
    title: "Sleep Optimization",
    desc: "Age-appropriate sleep recommendations backed by wellness guidelines.",
  },
  {
    id: "women",
    icon: "🌸",
    title: "Women's Wellness",
    desc: "Dedicated menstrual cycle tracking with phase-based wellness suggestions.",
  },
];

const STEPS = [
  {
    num: 1,
    title: "Create Your Account",
    desc: "Sign up with your name and email — free and takes under a minute.",
  },
  {
    num: 2,
    title: "Build Your Profile",
    desc: "Select Men, Women, or Children. Enter your age, weight, height, activity level, and goals.",
  },
  {
    num: 3,
    title: "Get Personalized Recommendations",
    desc: "Our recommendation engine generates a plan unique to your profile — diet, exercise, yoga, and more.",
  },
  {
    num: 4,
    title: "Track Your Progress",
    desc: "Log your daily activities, meals, water, and sleep. Watch your Wellness Score grow.",
  },
];

const TESTIMONIALS = [
  {
    id: "t1",
    initial: "R",
    name: "Rahul M.",
    role: "Fitness Enthusiast",
    text: '"The personalized meal plan actually takes into account that I\'m vegetarian AND trying to build strength. Previous apps just gave everyone the same plan."',
  },
  {
    id: "t2",
    initial: "P",
    name: "Priya S.",
    role: "Yoga Practitioner",
    text: '"The menstrual wellness module is thoughtful and doesn\'t make any scary medical claims. It just gives helpful, kind suggestions for each phase."',
  },
  {
    id: "t3",
    initial: "A",
    name: "Anita K.",
    role: "Parent of Two",
    text: '"Finally a family wellness app that treats children differently from adults. The child recommendations focus on healthy routines, not weight loss."',
  },
];

function Home() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      navigate("/dashboard");
    }
  }, [token, navigate]);

  return (
    <div>
      <nav className="landing-nav">
        <div className="landing-logo">
          <div className="landing-logo-icon">🌿</div>
          WellSync
        </div>
        <div className="landing-nav-actions">
          <Link to="/login" className="btn btn--secondary btn--sm">
            Log In
          </Link>
          <Link to="/signup" className="btn btn--primary btn--sm">
            Get Started Free
          </Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero__content">
          <div className="hero__badge">
            🌿 Personalized Health for Every Family Member
          </div>
          <h1 className="hero__title">
            Your Wellness,{" "}
            <span className="hero__title-accent">Personalized.</span>
          </h1>
          <p className="hero__subtitle">
            WellSync creates intelligent, personalized health and wellness plans
            for men, women, and children — covering diet, exercise, yoga,
            hydration, and sleep, tailored to your unique profile.
          </p>
          <div className="hero__cta">
            <Link to="/signup" className="btn btn--primary btn--xl">
              Start Your Wellness Journey →
            </Link>
            <a href="#how-it-works" className="btn btn--secondary btn--xl">
              See How It Works
            </a>
          </div>
          <div className="hero__stats">
            <div>
              <div className="hero__stat-value">3</div>
              <div className="hero__stat-label">Profile Types</div>
            </div>
            <div>
              <div className="hero__stat-value">7+</div>
              <div className="hero__stat-label">Wellness Areas</div>
            </div>
            <div>
              <div className="hero__stat-value">100%</div>
              <div className="hero__stat-label">Personalized</div>
            </div>
          </div>
        </div>
      </section>

      <section className="features" id="features">
        <div className="container">
          <div className="section-header">
            <h2>Everything Your Family Needs</h2>
            <p>
              Comprehensive wellness coverage across all dimensions of health,
              personalized for each family member.
            </p>
          </div>
          <div className="grid grid-auto stagger">
            {FEATURES.map((feat) => (
              <div key={feat.id} className="feature-card animate-fadeIn">
                <div className="feature-card__icon">{feat.icon}</div>
                <div className="feature-card__title">{feat.title}</div>
                <p className="feature-card__desc">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="for-whom" id="for-whom">
        <div className="container">
          <div className="section-header">
            <h2>Built for Every Family Member</h2>
            <p>
              Separate, thoughtfully designed wellness experiences for men,
              women, and children.
            </p>
          </div>
          <div className="grid grid-3 stagger">
            <div className="profile-card profile-card--men animate-fadeIn">
              <span className="profile-card__emoji">👨</span>
              <h3 className="profile-card__title">Men</h3>
              <div className="profile-card__items">
                <span className="profile-card__item">
                  ✓ Strength & muscle development plans
                </span>
                <span className="profile-card__item">
                  ✓ Fitness & cardio programs
                </span>
                <span className="profile-card__item">
                  ✓ Weight management strategies
                </span>
                <span className="profile-card__item">
                  ✓ High-protein meal recommendations
                </span>
              </div>
            </div>

            <div className="profile-card profile-card--women animate-fadeIn">
              <span className="profile-card__emoji">👩</span>
              <h3 className="profile-card__title">Women</h3>
              <div className="profile-card__items">
                <span className="profile-card__item">
                  ✓ Flexible & balanced fitness plans
                </span>
                <span className="profile-card__item">
                  ✓ Menstrual cycle wellness tracking
                </span>
                <span className="profile-card__item">
                  ✓ Mood & energy-aware suggestions
                </span>
                <span className="profile-card__item">
                  ✓ Iron & calcium-rich nutrition focus
                </span>
              </div>
            </div>

            <div className="profile-card profile-card--child animate-fadeIn">
              <span className="profile-card__emoji">👶</span>
              <h3 className="profile-card__title">Children</h3>
              <div className="profile-card__items">
                <span className="profile-card__item">
                  ✓ Healthy growth-focused nutrition
                </span>
                <span className="profile-card__item">
                  ✓ Age-appropriate activity plans
                </span>
                <span className="profile-card__item">
                  ✓ Sleep & routine guidance
                </span>
                <span className="profile-card__item">
                  ✓ Screen-time & outdoor play balance
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2>How WellSync Works</h2>
            <p>Get your personalized wellness plan in minutes.</p>
          </div>
          <div className="grid grid-2 gap-6">
            {STEPS.map((step) => (
              <div key={step.num} className="card">
                <div className="step-card">
                  <div className="step-number">{step.num}</div>
                  <div className="step-content">
                    <h4>{step.title}</h4>
                    <p>{step.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="testimonial-section">
        <div className="container">
          <div className="section-header">
            <h2>Trusted by Wellness Seekers</h2>
            <p>See how WellSync helps real people reach their wellness goals.</p>
          </div>
          <div className="grid grid-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.id} className="testimonial-card">
                <div className="testimonial-card__stars">★★★★★</div>
                <p className="testimonial-card__text">{t.text}</p>
                <div className="testimonial-card__author">
                  <div className="testimonial-card__avatar">{t.initial}</div>
                  <div>
                    <div className="testimonial-card__name">{t.name}</div>
                    <div className="testimonial-card__role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <h2>Ready to Start Your Wellness Journey?</h2>
          <p>
            Join WellSync today. It's free, personalized, and takes just 3
            minutes to set up.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link to="/signup" className="btn btn--white btn--lg">
              Create Free Account →
            </Link>
            <Link to="/login" className="btn btn--outline-white btn--lg">
              Already a Member? Log In
            </Link>
          </div>
        </div>
      </section>

      <div className="disclaimer-banner">
        <p className="disclaimer-text">
          ⚕️ <strong>Medical Disclaimer:</strong> WellSync provides general
          wellness information and personalized educational recommendations. It
          is not a substitute for professional medical advice, diagnosis, or
          treatment. Always consult a qualified healthcare professional for
          health decisions.
        </p>
      </div>

      <footer className="footer-bottom">
        <div className="container">
          <div className="footer-bottom-inner">
            <div className="flex items-center gap-2">
              <div
                className="landing-logo-icon"
                style={{ width: "28px", height: "28px", fontSize: "0.9rem" }}
              >
                🌿
              </div>
              <span
                style={{
                  fontFamily: "var(--font-heading)",
                  fontWeight: 600,
                  fontSize: "var(--text-sm)",
                }}
              >
                WellSync
              </span>
              <span
                style={{
                  fontSize: "var(--text-xs)",
                  color: "var(--color-text-muted)",
                }}
              >
                React Frontend | Educational Project
              </span>
            </div>
            <div className="footer-bottom-links">
              <Link to="/login">Login</Link>
              <Link to="/signup">Sign Up</Link>
              <Link to="/dashboard">Dashboard</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
