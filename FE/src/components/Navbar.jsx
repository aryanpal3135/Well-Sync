import { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import "../css/style.css";
import "../css/responsive.css";

function Navbar() {
  const { activeProfileGender, logoutSession } = useContext(AuthContext);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    logoutSession();
    setDrawerOpen(false);
    navigate("/login");
  }

  function closeDrawer() {
    setDrawerOpen(false);
  }

  return (
    <>
      <nav className="navbar">
        <div className="container navbar__inner">
          <Link to="/dashboard" className="navbar__logo">
            <div className="navbar__logo-icon">🌿</div>
            WellSync
          </Link>

          <div className="navbar__nav">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                isActive ? "navbar__link active" : "navbar__link"
              }
            >
              📊 Dashboard
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                isActive ? "navbar__link active" : "navbar__link"
              }
            >
              👤 Profile
            </NavLink>
            <NavLink
              to="/recommendations"
              className={({ isActive }) =>
                isActive ? "navbar__link active" : "navbar__link"
              }
            >
              💡 Recommendations
            </NavLink>
            <NavLink
              to="/progress"
              className={({ isActive }) =>
                isActive ? "navbar__link active" : "navbar__link"
              }
            >
              📈 Progress
            </NavLink>
            {activeProfileGender === "women" && (
              <NavLink
                to="/menstrual"
                className={({ isActive }) =>
                  isActive ? "navbar__link active" : "navbar__link"
                }
              >
                🌸 Cycle
              </NavLink>
            )}
          </div>

          <div className="navbar__actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={handleLogout}
            >
              ↩ Logout
            </button>
            <button
              type="button"
              className={drawerOpen ? "navbar__burger open" : "navbar__burger"}
              aria-label="Menu"
              onClick={() => setDrawerOpen((prev) => !prev)}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </nav>

      <div
        className={
          drawerOpen ? "navbar__mobile-drawer open" : "navbar__mobile-drawer"
        }
      >
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            isActive ? "navbar__link active" : "navbar__link"
          }
          onClick={closeDrawer}
        >
          📊 Dashboard
        </NavLink>
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            isActive ? "navbar__link active" : "navbar__link"
          }
          onClick={closeDrawer}
        >
          👤 Profile
        </NavLink>
        <NavLink
          to="/recommendations"
          className={({ isActive }) =>
            isActive ? "navbar__link active" : "navbar__link"
          }
          onClick={closeDrawer}
        >
          💡 Recommendations
        </NavLink>
        <NavLink
          to="/progress"
          className={({ isActive }) =>
            isActive ? "navbar__link active" : "navbar__link"
          }
          onClick={closeDrawer}
        >
          📈 Progress
        </NavLink>
        {activeProfileGender === "women" && (
          <NavLink
            to="/menstrual"
            className={({ isActive }) =>
              isActive ? "navbar__link active" : "navbar__link"
            }
            onClick={closeDrawer}
          >
            🌸 Cycle
          </NavLink>
        )}
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={handleLogout}
        >
          ↩ Logout
        </button>
      </div>
    </>
  );
}

export default Navbar;
