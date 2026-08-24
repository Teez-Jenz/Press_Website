"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { School } from "@/types/database";
import { FiSave } from "react-icons/fi";

export default function AdminSettingsPage() {
  const [form, setForm] = useState<Partial<School>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.from("school").select("*").single().then(({ data }) => {
      if (data) setForm(data as School);
      setLoading(false);
    });
  }, []);

  function setField(k: keyof School, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);

    const { error: e2 } = form.id
      ? await supabase.from("school").update({ ...form, updated_at: new Date().toISOString() }).eq("id", form.id)
      : await supabase.from("school").insert({ ...form });

    if (e2) { setError(e2.message); }
    else { setSuccess(true); }
    setSaving(false);
  }

  if (loading) return <div className="admin-page"><p className="admin-loading-text">Loading settings…</p></div>;

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <h1 className="admin-page__title">School Settings</h1>
      </div>

      {success && <div className="admin-success">Settings saved successfully.</div>}
      {error && <div className="admin-error">{error}</div>}

      <form onSubmit={handleSave}>
        <div className="admin-settings-grid">
          {/* Identity */}
          <div className="admin-card">
            <h3 className="admin-card__title">Identity</h3>
            {([
              ["name", "School Name", "text"],
              ["motto", "Motto", "text"],
              ["description", "Description", "textarea"],
              ["logo_url", "Logo URL", "url"],
              ["hero_image_url", "Hero Image URL", "url"],
            ] as [keyof School, string, string][]).map(([key, label, type]) => (
              <div key={key} className="admin-form__field">
                <label className="admin-form__label">{label}</label>
                {type === "textarea" ? (
                  <textarea
                    value={(form[key] as string) ?? ""}
                    onChange={(e) => setField(key, e.target.value)}
                    className="admin-form__textarea"
                    rows={3}
                  />
                ) : (
                  <input
                    type={type}
                    value={(form[key] as string) ?? ""}
                    onChange={(e) => setField(key, e.target.value)}
                    className="admin-form__input"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Contact */}
          <div className="admin-card">
            <h3 className="admin-card__title">Contact</h3>
            {([
              ["address", "Address", "text"],
              ["phone", "Phone", "tel"],
              ["email", "Email", "email"],
              ["website", "Website", "url"],
            ] as [keyof School, string, string][]).map(([key, label, type]) => (
              <div key={key} className="admin-form__field">
                <label className="admin-form__label">{label}</label>
                <input
                  type={type}
                  value={(form[key] as string) ?? ""}
                  onChange={(e) => setField(key, e.target.value)}
                  className="admin-form__input"
                />
              </div>
            ))}
          </div>

          {/* Social */}
          <div className="admin-card">
            <h3 className="admin-card__title">Social Media</h3>
            {([
              ["facebook", "Facebook URL"],
              ["instagram", "Instagram URL"],
              ["twitter", "Twitter/X URL"],
              ["youtube", "YouTube URL"],
            ] as [keyof School, string][]).map(([key, label]) => (
              <div key={key} className="admin-form__field">
                <label className="admin-form__label">{label}</label>
                <input
                  type="url"
                  value={(form[key] as string) ?? ""}
                  onChange={(e) => setField(key, e.target.value)}
                  className="admin-form__input"
                  placeholder="https://…"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="admin-settings-footer">
          <button type="submit" disabled={saving} className="admin-btn admin-btn--primary admin-btn--lg">
            <FiSave size={16} /> {saving ? "Saving…" : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
