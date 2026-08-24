"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { FiMail, FiLock, FiLogIn } from "react-icons/fi";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (authError || !data.session) {
      setError(authError?.message ?? "Login failed. Please check your credentials.");
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Header */}
        <div className="login-card__header">
          <div className="login-card__icon">
            <FiLogIn size={24} />
          </div>
          <h1 className="login-card__title">Staff Login</h1>
          <p className="login-card__subtitle">
            Sign in to access the editorial dashboard
          </p>
        </div>

        {/* Form */}
        <form className="login-form" onSubmit={handleLogin} noValidate>
          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <div className="login-form__field">
            <label htmlFor="login-email" className="login-form__label">
              Email address
            </label>
            <div className="login-form__input-wrap">
              <FiMail size={16} className="login-form__input-icon" />
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="login-form__input"
                placeholder="staff@school.edu"
                required
                autoComplete="email"
                disabled={loading}
              />
            </div>
          </div>

          <div className="login-form__field">
            <label htmlFor="login-password" className="login-form__label">
              Password
            </label>
            <div className="login-form__input-wrap">
              <FiLock size={16} className="login-form__input-icon" />
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="login-form__input"
                placeholder="••••••••"
                required
                autoComplete="current-password"
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            id="login-submit"
            className="login-form__submit"
            disabled={loading}
          >
            <FiLogIn size={16} />
            {loading ? "Signing in…" : "Sign In"}
          </button>

          <p className="login-signup-link">
            Want to join the press team?{" "}
            <a href="/signup" className="login-signup-link__a">Apply here →</a>
          </p>
        </form>
      </div>
    </div>
  );
}
