"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { NewsCategory } from "@/types/database";
import { FiPlusCircle, FiTrash2, FiSave } from "react-icons/fi";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<NewsCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const { data } = await supabase.from("news_categories").select("*").order("display_order", { ascending: true });
    setCategories((data ?? []) as NewsCategory[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function slugify(s: string) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }

  async function addCategory() {
    if (!newName.trim()) { setError("Name is required."); return; }
    setSaving(true);
    const slug = newSlug.trim() || slugify(newName);
    const maxOrder = categories.reduce((m, c) => Math.max(m, c.display_order), 0);
    await supabase.from("news_categories").insert({ name: newName.trim(), slug, display_order: maxOrder + 1, is_active: true });
    setNewName(""); setNewSlug(""); setError(""); setSaving(false);
    load();
  }

  async function toggleActive(id: string, current: boolean) {
    await supabase.from("news_categories").update({ is_active: !current }).eq("id", id);
    load();
  }

  async function deleteCategory(id: string) {
    if (!confirm("Delete this category? Articles in it won't be deleted but will lose their category.")) return;
    await supabase.from("news_categories").delete().eq("id", id);
    load();
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <h1 className="admin-page__title">Categories</h1>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {/* Add new */}
      <div className="admin-card">
        <h3 className="admin-card__title">Add Category</h3>
        <div className="admin-form__row">
          <div className="admin-form__field">
            <label className="admin-form__label">Name</label>
            <input type="text" value={newName} onChange={(e) => { setNewName(e.target.value); if (!newSlug) setNewSlug(slugify(e.target.value)); }} className="admin-form__input" placeholder="e.g. Sports" />
          </div>
          <div className="admin-form__field">
            <label className="admin-form__label">Slug</label>
            <input type="text" value={newSlug} onChange={(e) => setNewSlug(slugify(e.target.value))} className="admin-form__input admin-form__input--mono" placeholder="e.g. sports" />
          </div>
          <div className="admin-form__field admin-form__field--action">
            <button onClick={addCategory} disabled={saving} className="admin-btn admin-btn--primary">
              <FiPlusCircle size={15} /> Add
            </button>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="admin-card">
        <div className="admin-table-wrap">
          {loading ? <div className="admin-table-loading">Loading…</div> : (
            <table className="admin-table">
              <thead>
                <tr><th>Name</th><th>Slug</th><th>Order</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td><code className="admin-code">{c.slug}</code></td>
                    <td>{c.display_order}</td>
                    <td>
                      <span className={`admin-badge ${c.is_active ? "admin-badge--green" : "admin-badge--gray"}`}>
                        {c.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button onClick={() => toggleActive(c.id, c.is_active)} className="admin-btn admin-btn--sm admin-btn--secondary">
                          {c.is_active ? "Deactivate" : "Activate"}
                        </button>
                        <button onClick={() => deleteCategory(c.id)} className="admin-icon-btn admin-icon-btn--danger" title="Delete">
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
