import { createContext, useState } from "react";

// Context API setup following Section 23 of the React notes
const AuthContext = createContext();

function getInitialUser() {
  try {
    const raw = localStorage.getItem("wellsync_current_user");
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    localStorage.getItem("wellsync_jwt_token") || ""
  );
  const [user, setUser] = useState(getInitialUser());
  const [activeProfileId, setActiveProfileId] = useState(
    localStorage.getItem("wellsync_active_profile_id") || ""
  );
  const [activeProfileGender, setActiveProfileGender] = useState(
    localStorage.getItem("wellsync_active_profile_gender") || ""
  );

  function loginSession(newToken, newUser) {
    localStorage.setItem("wellsync_jwt_token", newToken);
    localStorage.setItem("wellsync_current_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  function logoutSession() {
    localStorage.removeItem("wellsync_jwt_token");
    localStorage.removeItem("wellsync_current_user");
    localStorage.removeItem("wellsync_active_profile_id");
    localStorage.removeItem("wellsync_active_profile_gender");
    setToken("");
    setUser(null);
    setActiveProfileId("");
    setActiveProfileGender("");
  }

  function selectActiveProfile(profile) {
    if (!profile) {
      localStorage.removeItem("wellsync_active_profile_id");
      localStorage.removeItem("wellsync_active_profile_gender");
      setActiveProfileId("");
      setActiveProfileGender("");
      return;
    }
    const pid = profile._id || profile.id || "";
    localStorage.setItem("wellsync_active_profile_id", pid);
    localStorage.setItem("wellsync_active_profile_gender", profile.gender || "");
    setActiveProfileId(pid);
    setActiveProfileGender(profile.gender || "");
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        activeProfileId,
        activeProfileGender,
        loginSession,
        logoutSession,
        selectActiveProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
