"use client";

import { useEffect, useState, useCallback } from "react";
import { DeleteConfirmModal } from "@/app/components/DeleteConfirmModal";
import Link from "next/link";
import { adminFetch } from "@/lib/admin-fetch";
import { FiPlusCircle, FiEdit2, FiTrash2, FiEye, FiEyeOff, FiSearch } from "react-icons/fi";

export default function AdminNewsPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null); // Add this
  const [articleToDelete, setArticleToDelete] = useState<{ id: string; title: string } | null>(null); // NEw

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ filter, search });
    const r = await adminFetch(`/api/admin/news?${params}`);
    if (!r.ok) {
      const err = await r.json();
      setError(err.error);
      setArticles([]);
    } else {
      const data = await r.json();
      setArticles(data);
    }
    setLoading(false);
  }, [filter, search]);

  useEffect(() => { load(); }, [load]);

  async function togglePublish(id: string, current: boolean) {
    try {
      const r = await adminFetch("/api/admin/news", {
        method: "PATCH",
        body: JSON.stringify({
          id,
          is_published: !current,
          published_at: !current ? new Date().toISOString() : null
        }),
      });
      if (!r.ok) {
        const err = await r.json();
        alert("Error: " + err.error);
        return;
      }
      load();
    } catch (e) {
      console.error("Toggle publish error:", e);
      alert("Failed to toggle publish");
    }
  }

  function requestDelete(id: string, title: string) {
    setArticleToDelete({ id, title });
  }

  function cancelDelete() {
    setArticleToDelete(null);
  }

  async function confirmDelete() {
    if (!articleToDelete) return;
    const id = articleToDelete.id;
    setDeleting(id);
    try {
      const r = await adminFetch(`/api/admin/news?id=${id}`, { method: "DELETE" });
      if (!r.ok) {
        const err = await r.json();
        alert("Error: " + err.error);
        setDeleting(null);
        return;
      }
      setArticleToDelete(null);
      load();
    } catch (e) {
      console.error("Delete error:", e);
      alert("Failed to delete article");
    } finally {
      setDeleting(null);
    }
  }

  function formatDate(d: string | null) {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <h1 className="admin-page__title">Articles</h1>
        <Link href="/admin/news/create" className="admin-btn admin-btn--primary">
          <FiPlusCircle size={15} /> New Article
        </Link>
      </div>

      {error && (
        <div style={{ padding: "12px", background: "#fee", color: "#c00", borderRadius: "4px", marginBottom: "16px" }}>
          Error: {error}
        </div>
      )}

      {/* Filters */}
      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <FiSearch size={15} className="admin-search-icon" />
          <input
            type="search"
            placeholder="Search articles…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-search-input"
          />
        </div>
        <div className="admin-filter-tabs">
          {(["all", "published", "draft"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`admin-filter-tab ${filter === f ? "admin-filter-tab--active" : ""}`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          {loading ? (
            <div className="admin-table-loading">Loading articles…</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Author</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Views</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {articles.length === 0 ? (
                  <tr><td colSpan={7} className="admin-table__empty">No articles found.</td></tr>
                ) : articles.map((a) => {
                  const authorName = (a.profiles as any)?.display_name ?? (a.profiles as any)?.full_name ?? a.author ?? "—";
                  return (
                    <tr key={a.id} className={deleting === a.id ? "admin-table__row--deleting" : ""}>
                      <td className="admin-table__title">
                        <Link href={`/news/${a.slug}`} target="_blank" className="admin-link">{a.title}</Link>
                      </td>
                      <td>{(a.news_categories as any)?.name ?? "—"}</td>
                      <td>{authorName}</td>
                      <td>
                        <span className={`admin-badge ${a.is_published ? "admin-badge--green" : "admin-badge--gray"}`}>
                          {a.is_published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>{formatDate(a.published_at)}</td>
                      <td>{(a.views ?? 0).toLocaleString()}</td>
                      <td>
                        <div className="admin-actions">
                          <Link href={`/admin/news/${a.id}/edit`} className="admin-icon-btn" title="Edit">
                            <FiEdit2 size={15} />
                          </Link>
                          <button
                            onClick={() => togglePublish(a.id, a.is_published)}
                            className="admin-icon-btn"
                            title={a.is_published ? "Unpublish" : "Publish"}
                          >
                            {a.is_published ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                          </button>
                          <button
                            onClick={() => requestDelete(a.id, a.title)}
                            className="admin-icon-btn admin-icon-btn--danger"
                            title="Delete"
                            disabled={deleting === a.id}
                          >
                            <FiTrash2 size={15} />
                          </button>
                          <DeleteConfirmModal
                            isOpen={!!articleToDelete}
                            title="Delete Article"
                            message={`Are you sure you want to delete "${articleToDelete?.title}"? This cannot be undone.`}
                            onConfirm={confirmDelete}
                            onCancel={cancelDelete}
                            isDeleting={!!deleting}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
