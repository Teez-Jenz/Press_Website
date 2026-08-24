"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { NewsCategory } from "@/types/database";
import { FiSave, FiArrowLeft, FiTrash2 } from "react-icons/fi";

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [categories, setCategories] = useState<NewsCategory[]>([]);
  const [loading, setLoading] = useState(true);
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
    async function load() {
      const [articleRes, catRes] = await Promise.all([
        supabase.from("news").select("*").eq("id", id).single(),
        supabase.from("news_categories").select("*").eq("is_active", true).order("display_order", { ascending: true }),
      ]);
      if (articleRes.data) {
        const a = articleRes.data as any;
        setForm({
          title: a.title ?? "",
          slug: a.slug ?? "",
          category_id: a.category_id ?? "",
          excerpt: a.excerpt ?? "",
          content: a.content ?? "",
          image_url: a.image_url ?? "",
          is_featured: a.is_featured ?? false,
          is_published: a.is_published ?? false,
        });
      }
      setCategories((catRes.data ?? []) as NewsCategory[]);
      setLoading(false);
    }
    if (id) load();
  }, [id]);

  function setField(k: keyof typeof form, v: string | boolean) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSave(publish?: boolean) {
    setSaving(true);
    setError("");
    const isPublished = publish !== undefined ? publish : form.is_published;
    const payload: any = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      excerpt: form.excerpt.trim() || null,
      content: form.content.trim() || null,
      image_url: form.image_url.trim() || null,
      category_id: form.category_id || null,
      is_featured: form.is_featured,
      is_published: isPublished,
      published_at: isPublished && !form.is_published ? new Date().toISOString() : undefined,
      updated_at: new Date().toISOString(),
    };
    const { error: e } = await supabase.from("news").update(payload).eq("id", id);
    if (e) { setError(e.message); setSaving(false); }
    else router.push("/admin/news");
  }

  async function handleDelete() {
    if (!confirm("Permanently delete this article?")) return;
    await supabase.from("news").delete().eq("id", id);
    router.push("/admin/news");
  }

  if (loading) return <div className="admin-page"><p className="admin-loading-text">Loading…</p></div>;

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div className="admin-page__back">
          <button onClick={() => router.back()} className="admin-back-btn">
            <FiArrowLeft size={16} /> Back
          </button>
          <h1 className="admin-page__title">Edit Article</h1>
        </div>
        <div className="admin-page__actions">
          <button onClick={handleDelete} className="admin-btn admin-btn--danger">
            <FiTrash2 size={15} /> Delete
          </button>
          <button onClick={() => handleSave(false)} disabled={saving} className="admin-btn admin-btn--secondary">
            <FiSave size={15} /> Save Draft
          </button>
          <button onClick={() => handleSave(true)} disabled={saving} className="admin-btn admin-btn--primary">
            {saving ? "Saving…" : form.is_published ? "Update" : "Publish"}
          </button>
        </div>
      </div>

      {error && <div className="admin-error">{error}</div>}

      <div className="admin-editor-grid">
        <div className="admin-editor-main">
          <div className="admin-card">
            <div className="admin-form__field">
              <label className="admin-form__label">Title *</label>
              <input type="text" value={form.title} onChange={(e) => setField("title", e.target.value)} className="admin-form__input admin-form__input--lg" />
            </div>
            <div className="admin-form__field">
              <label className="admin-form__label">Slug</label>
              <input type="text" value={form.slug} onChange={(e) => setField("slug", e.target.value)} className="admin-form__input admin-form__input--mono" />
            </div>
            <div className="admin-form__field">
              <label className="admin-form__label">Excerpt</label>
              <textarea value={form.excerpt} onChange={(e) => setField("excerpt", e.target.value)} className="admin-form__textarea" rows={3} />
            </div>
            <div className="admin-form__field">
              <label className="admin-form__label">Content (HTML)</label>
              <textarea value={form.content} onChange={(e) => setField("content", e.target.value)} className="admin-form__textarea admin-form__textarea--tall" rows={20} />
            </div>
          </div>
        </div>

        <div className="admin-editor-sidebar">
          <div className="admin-card">
            <h3 className="admin-card__title">Category</h3>
            <select value={form.category_id} onChange={(e) => setField("category_id", e.target.value)} className="admin-form__select">
              <option value="">— Select category —</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="admin-card">
            <h3 className="admin-card__title">Featured Image</h3>
            <input type="url" value={form.image_url} onChange={(e) => setField("image_url", e.target.value)} className="admin-form__input" placeholder="https://…" />
            {form.image_url && <img src={form.image_url} alt="preview" className="admin-img-preview" />}
          </div>
          <div className="admin-card">
            <h3 className="admin-card__title">Options</h3>
            <label className="admin-checkbox">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => setField("is_featured", e.target.checked)} />
              <span>Featured article</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
