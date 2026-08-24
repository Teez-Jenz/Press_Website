"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { FiUser, FiMail, FiLock, FiEdit, FiCheckCircle, FiAlertCircle, FiArrowLeft } from "react-icons/fi";

type Role = "author" | "editor";

export default function SignupPage() {
  const [step, setStep] = useState<"form" | "success">("form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    full_name: "",
    display_name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "author" as Role,
    bio: "",
  });

  function update(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.full_name.trim()) { setError("Full name is required."); return; }
    if (!form.email.trim()) { setError("Email is required."); return; }
    if (form.password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (form.password !== form.confirmPassword) { setError("Passwords do not match."); return; }

    setLoading(true);

    // 1. Create Supabase Auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    const userId = authData.user?.id;
    if (!userId) {
      setError("Failed to create account. Please try again.");
      setLoading(false);
      return;
    }

    // 2. Create profile — is_active: false so admin must approve
    const { error: profileError } = await supabase.from("profiles").insert({
      id: userId,
      full_name: form.full_name.trim(),
      display_name: form.display_name.trim() || form.full_name.trim(),
      bio: form.bio.trim() || null,
      role: form.role,
      is_active: false, // pending admin approval
    });

    if (profileError) {
      // If profile insert fails, the auth user exists but has no profile
      // — admin can still see them in Supabase Auth dashboard
      setError(`Account created but profile setup failed: ${profileError.message}. Please contact an admin.`);
      setLoading(false);
      return;
    }

    // Sign out immediately — they need admin approval before logging in
    await supabase.auth.signOut();
    setStep("success");
    setLoading(false);
  }

  if (step === "success") {
    return (
      <main className="signup-page">
        <div className="signup-success">
          <div className="signup-success__icon"><FiCheckCircle size={52} /></div>
          <h1>Application Received!</h1>
          <p>
            Your registration as <strong>{form.role}</strong> has been submitted successfully.
            An admin will review and activate your account. You'll be able to log in once approved.
          </p>
          <p className="signup-success__email">We sent a confirmation email to <strong>{form.email}</strong>.</p>
          <Link href="/" className="signup-back-btn"><FiArrowLeft size={16} /> Back to Homepage</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="signup-page">
      <div className="signup-card">
        {/* Header */}
        <div className="signup-card__header">
          <Link href="/" className="signup-back-link"><FiArrowLeft size={15} /> Back to site</Link>
          <h1 className="signup-card__title">Join the Press Team</h1>
          <p className="signup-card__subtitle">
            Apply to become an author or editor. Your account will be reviewed by an admin before activation.
          </p>
        </div>

        {/* Role selector */}
        <div className="signup-role-tabs">
          <button
            type="button"
            onClick={() => update("role", "author")}
            className={`signup-role-tab ${form.role === "author" ? "signup-role-tab--active" : ""}`}
          >
            <span className="signup-role-tab__emoji">✍️</span>
            <strong>Author</strong>
            <span>Write and submit articles for review</span>
          </button>
          <button
            type="button"
            onClick={() => update("role", "editor")}
            className={`signup-role-tab ${form.role === "editor" ? "signup-role-tab--active" : ""}`}
          >
            <span className="signup-role-tab__emoji">📋</span>
            <strong>Editor</strong>
            <span>Review, publish, and manage articles</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="signup-form" noValidate>
          <div className="signup-form__row">
            <div className="signup-form__field">
              <label className="signup-form__label">Full Name *</label>
              <div className="signup-form__input-wrap">
                <FiUser size={15} className="signup-form__icon" />
                <input
                  type="text"
                  value={form.full_name}
                  onChange={(e) => update("full_name", e.target.value)}
                  placeholder="Your full name"
                  className="signup-form__input"
                  required
                />
              </div>
            </div>
            <div className="signup-form__field">
              <label className="signup-form__label">Display Name</label>
              <div className="signup-form__input-wrap">
                <FiEdit size={15} className="signup-form__icon" />
                <input
                  type="text"
                  value={form.display_name}
                  onChange={(e) => update("display_name", e.target.value)}
                  placeholder="Byline / pen name (optional)"
                  className="signup-form__input"
                />
              </div>
            </div>
          </div>

          <div className="signup-form__field">
            <label className="signup-form__label">Email Address *</label>
            <div className="signup-form__input-wrap">
              <FiMail size={15} className="signup-form__icon" />
              <input
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="you@example.com"
                className="signup-form__input"
                required
              />
            </div>
          </div>

          <div className="signup-form__row">
            <div className="signup-form__field">
              <label className="signup-form__label">Password *</label>
              <div className="signup-form__input-wrap">
                <FiLock size={15} className="signup-form__icon" />
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="signup-form__input"
                  required
                />
              </div>
            </div>
            <div className="signup-form__field">
              <label className="signup-form__label">Confirm Password *</label>
              <div className="signup-form__input-wrap">
                <FiLock size={15} className="signup-form__icon" />
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => update("confirmPassword", e.target.value)}
                  placeholder="Repeat your password"
                  className="signup-form__input"
                  required
                />
              </div>
            </div>
          </div>

          <div className="signup-form__field">
            <label className="signup-form__label">Short Bio</label>
            <textarea
              value={form.bio}
              onChange={(e) => update("bio", e.target.value)}
              placeholder="Tell us a bit about yourself and why you want to join the press team (optional)"
              className="signup-form__textarea"
              rows={3}
            />
          </div>

          {error && (
            <div className="signup-error">
              <FiAlertCircle size={15} /> {error}
            </div>
          )}

          <button type="submit" className="signup-submit-btn" disabled={loading}>
            {loading ? "Submitting application…" : `Apply as ${form.role.charAt(0).toUpperCase() + form.role.slice(1)}`}
          </button>

          <p className="signup-login-link">
            Already have an account? <Link href="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
