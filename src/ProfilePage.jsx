import { useEffect, useState } from "react";

const defaultProfile = {
  name: "Jane Doe",
  email: "jane@example.com",
  role: "Product Manager",
};

function ProfilePage({ session }) {
  const [profile, setProfile] = useState(defaultProfile);

  useEffect(() => {
    if (session?.user) {
      setProfile({
        name: session.user.user_metadata?.full_name || session.user.email?.split("@")[0] || defaultProfile.name,
        email: session.user.email || defaultProfile.email,
        role: session.user.user_metadata?.role || defaultProfile.role,
      });
      return;
    }

    const storedProfile = localStorage.getItem("userProfile");
    if (!storedProfile) {
      return;
    }

    try {
      const parsed = JSON.parse(storedProfile);
      setProfile({
        name: parsed.name || defaultProfile.name,
        email: parsed.email || defaultProfile.email,
        role: parsed.role || defaultProfile.role,
      });
    } catch {
      setProfile(defaultProfile);
    }
  }, []);

  return (
    <section className="content-card profile-card">
      <h3>My Profile</h3>
      <p className="profile-subtitle">User details are shown below.</p>
      <div className="profile-form">
        <div className="profile-label">
          <span>Name</span>
          <div className="profile-input">{profile.name}</div>
        </div>
        <div className="profile-label">
          <span>Email</span>
          <div className="profile-input">{profile.email}</div>
        </div>
        <div className="profile-label">
          <span>Role</span>
          <div className="profile-input">{profile.role}</div>
        </div>
      </div>
    </section>
  );
}

export default ProfilePage;
