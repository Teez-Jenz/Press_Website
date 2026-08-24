"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { NewsCategory } from "@/types/database";
import { FiSave, FiArrowLeft } from "react-icons/fi";

export default function CreateArticlePage() {
  const router = useRouter();
  const [categories, setCategories] = useState<NewsCategory[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    slug: "",
    category_id: "",
    excerpt: "",
    content: "",
    image_url: "",
    is_featured: false,
    is_published: false,
  });

  useEffect(() => {
    supabase
      .from("news_categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .then(({ data }) => setCategories((data ?? []) as NewsCategory[]));
  }, []);

  function slugify(s: string) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }

  function setField(k: keyof typeof form, v: string | boolean) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSave(publish: boolean) {
    if (!form.title.trim()) { setError("Title is required."); return; }
    setSaving(true);
    setError("");

    const { data: { session } } = await supabase.auth.getSession();
    const finalSlug = form.slug.trim() || slugify(form.title);

    const payload: any = {
      title: form.title.trim(),
      slug: finalSlug,
      excerpt: form.excerpt.trim() || null,
      content: form.content.trim() || null,
      image_url: form.image_url.trim() || null,
      category_id: form.category_id || null,
      author_id: session?.user.id ?? null,
      is_featured: form.is_featured,
      is_published: publish,
      published_at: publish ? new Date().toISOString() : null,
    };

    const { error: insertError } = await supabase.from("news").insert(payload);

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
    } else {
      router.push("/admin/news");
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div className="admin-page__back">
          <button onClick={() => router.back()} className="admin-back-btn">
            <FiArrowLeft size={16} /> Back
          </button>
          <h1 className="admin-page__title">New Article</h1>
        </div>
        <div className="admin-page__actions">
          <button onClick={() => handleSave(false)} disabled={saving} className="admin-btn admin-btn--secondary">
            <FiSave size={15} /> Save Draft
          </button>
          <button onClick={() => handleSave(true)} disabled={saving} className="admin-btn admin-btn--primary">
            {saving ? "Publishing…" : "Publish"}
          </button>
        </div>
      </div>

      {error && <div className="admin-error">{error}</div>}

      <div className="admin-editor-grid">
        {/* Main content */}
        <div className="admin-editor-main">
          <div className="admin-card">
            <div className="admin-form__field">
              <label className="admin-form__label">Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => {
                  setField("title", e.target.value);
                  if (!form.slug) setField("slug", slugify(e.target.value));
                }}
                className="admin-form__input admin-form__input--lg"
                placeholder="Article title…"
              />
            </div>
            <div className="admin-form__field">
              <label className="admin-form__label">Slug</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setField("slug", slugify(e.target.value))}
                className="admin-form__input admin-form__input--mono"
                placeholder="auto-generated-from-title"
              />
            </div>
            <div className="admin-form__field">
              <label className="admin-form__label">Excerpt</label>
              <textarea
                value={form.excerpt}
                onChange={(e) => setField("excerpt", e.target.value)}
                className="admin-form__textarea"
                rows={3}
                placeholder="Short description shown in article cards…"
              />
            </div>
            <div className="admin-form__field">
              <label className="admin-form__label">Content (HTML)</label>
              <textarea
                value={form.content}
                onChange={(e) => setField("content", e.target.value)}
                className="admin-form__textarea admin-form__textarea--tall"
                rows={20}
                placeholder="<p>Article content here…</p>"
              />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="admin-editor-sidebar">
          <div className="admin-card">
            <h3 className="admin-card__title">Category</h3>
            <select
              value={form.category_id}
              onChange={(e) => setField("category_id", e.target.value)}
              className="admin-form__select"
            >
              <option value="">— Select category —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="admin-card">
            <h3 className="admin-card__title">Featured Image</h3>
            <input
              type="url"
              value={form.image_url}
              onChange={(e) => setField("image_url", e.target.value)}
              className="admin-form__input"
              placeholder="https://…"
            />
            {form.image_url && (
              <img src={form.image_url} alt="preview" className="admin-img-preview" />
            )}
          </div>

          <div className="admin-card">
            <h3 className="admin-card__title">Options</h3>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setField("is_featured", e.target.checked)}
              />
              <span>Featured article</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
