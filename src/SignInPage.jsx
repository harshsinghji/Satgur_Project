import { useState } from "react";
import { supabase } from "./lib/supabaseClient";

function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleEmailSignIn = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMessage(error.message || "Unable to sign in.");
    }
    setIsSubmitting(false);
  };

  return (
    <section className="content-card signin-card">
      <h3>Sign In</h3>
      <p className="profile-subtitle">Log in to access your profile and app features.</p>
      <form className="profile-form" onSubmit={handleEmailSignIn}>
        <label className="profile-label">
          <span>Email</span>
          <input
            className="profile-input"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />
        </label>
        <label className="profile-label">
          <span>Password</span>
          <input
            className="profile-input"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            required
          />
        </label>
        <button type="submit" className="profile-save-btn" disabled={isSubmitting}>
          {isSubmitting ? "Signing In..." : "Sign In"}
        </button>
      </form>
      {errorMessage && <p className="signin-error-msg">{errorMessage}</p>}
    </section>
  );
}

export default SignInPage;
