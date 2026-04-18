import { useEffect, useMemo, useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import ProfilePage from "./ProfilePage";
import SignInPage from "./SignInPage";
import { isSupabaseConfigured, supabase } from "./lib/supabaseClient";

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [session, setSession] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession ?? null);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const profileName = useMemo(() => {
    if (session?.user?.user_metadata?.full_name) {
      return session.user.user_metadata.full_name;
    }
    if (session?.user?.email) {
      return session.user.email.split("@")[0];
    }

    const storedProfile = localStorage.getItem("userProfile");
    if (!storedProfile) {
      return "Jane Doe";
    }

    try {
      const parsed = JSON.parse(storedProfile);
      return parsed.name?.trim() || "Jane Doe";
    } catch {
      return "Jane Doe";
    }
  }, [location.pathname, session]);

  const openProfile = () => {
    setMenuOpen(false);
    navigate("/profile");
  };

  const signOut = async () => {
    setMenuOpen(false);
    if (supabase) {
      await supabase.auth.signOut();
    }
    navigate("/");
  };

  const showSignInPage = isSupabaseConfigured && !session;

  return (
    <div className={`app-shell ${isDarkMode ? "dark" : "light"} ${showSignInPage ? "app-shell--signin" : ""}`}>
      {!showSignInPage && (
        <aside id="sidebar" className="sidebar" aria-label="Sidebar navigation">
        <div className="sidebar-header">
          <h2 className="brand-title">
            <span className="brand-icon" aria-hidden="true">M</span>
            <span className="brand-text">My App</span>
          </h2>
        </div>
        <nav className="sidebar-nav">
          <Link to="/" className={`nav-link ${location.pathname === "/" ? "active" : ""}`}>
            <span className="nav-icon" aria-hidden="true">🏠</span>
            <span className="nav-label">Home</span>
          </Link>
          <Link to="/profile" className={`nav-link ${location.pathname === "/profile" ? "active" : ""}`}>
            <span className="nav-icon" aria-hidden="true">👤</span>
            <span className="nav-label">Profile</span>
          </Link>
          <a href="#" className="nav-link" onClick={(event) => event.preventDefault()}>
            <span className="nav-icon" aria-hidden="true">📊</span>
            <span className="nav-label">Analytics</span>
          </a>
          <a href="#" className="nav-link">
            <span className="nav-icon" aria-hidden="true">⚙️</span>
            <span className="nav-label">Settings</span>
          </a>
        </nav>
        <div className="sidebar-footer">
          <div className="profile-row">
            <div className="profile-info">
              <span className="profile-avatar" aria-hidden="true">👩</span>
              <span className="profile-name">{profileName}</span>
            </div>
            <button
              type="button"
              className="profile-settings-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Profile settings"
              title="Profile settings"
            >
              ⚙️
            </button>
          </div>
          {menuOpen && (
            <div className="profile-menu">
              <button type="button" className="profile-menu-item" onClick={openProfile}>
                My Profile
              </button>
              <button type="button" className="profile-menu-item" onClick={signOut}>
                Sign Out
              </button>
            </div>
          )}
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle light and dark mode"
            title="Toggle theme"
          >
            <span className="toggle-icon" aria-hidden="true">
              {isDarkMode ? "☀️" : "🌙"}
            </span>
            <span className="toggle-label">
              {isDarkMode ? "Light Mode" : "Dark Mode"}
            </span>
          </button>
        </div>
        </aside>
      )}

      <main className="main-content">
        {!showSignInPage && (
          <header className="topbar">
            <h1>{location.pathname === "/profile" ? "My Profile" : "Homepage"}</h1>
          </header>
        )}
        {showSignInPage ? (
          <SignInPage />
        ) : !isSupabaseConfigured ? (
          <section className="content-card">
            <h3>Supabase Not Configured</h3>
            <p>
              Add your values in <code>.env</code> (from <code>.env.example</code>)
              to connect this app to Supabase.
            </p>
          </section>
        ) : (
          <Routes>
            <Route
              path="/"
              element={(
                <section className="content-card">
                  <h3>Welcome</h3>
                  <p>
                    Hover over the sidebar to expand it fully. Use the settings
                    button in the footer for My Profile and Sign Out.
                  </p>
                </section>
              )}
            />
            <Route path="/profile" element={<ProfilePage session={session} />} />
          </Routes>
        )}
      </main>
    </div>
  );
}

export default App;
