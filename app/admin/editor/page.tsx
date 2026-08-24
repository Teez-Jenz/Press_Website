"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  FiPlusCircle, FiEdit2, FiEye, FiEyeOff, FiTrash2,
  FiSearch, FiMessageSquare, FiFileText, FiCheckCircle,
} from "react-icons/fi";
import { HiFire } from "react-icons/hi";

/**
 * Editor Dashboard
 * Editors can: create, edit, publish/unpublish, delete articles + moderate comments.
 * They CANNOT manage users or school settings (those items are hidden in the sidebar via adminOnly).
 */
export default function EditorDashboard() {
  const [articles, setArticles] = useState<any[]>([]);
  const [pendingComments, setPendingComments] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0, pending: 0 });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    let q = supabase
      .from("news")
      .select("id, title, slug, is_published, is_featured, published_at, views, comments_count, author, news_categories(name), profiles(full_name, display_name)")
      .order("created_at", { ascending: false });
    if (filter === "published") q = q.eq("is_published", true);
    if (filter === "draft") q = q.eq("is_published", false);

    const [newsRes, commentsRes, allNewsRes] = await Promise.all([
      q,
      supabase.from("comments").select("id, name, comment, created_at, news(title, slug)").eq("is_approved", false).order("created_at", { ascending: false }).limit(6),
      supabase.from("news").select("is_published"),
    ]);

    let results = (newsRes.data ?? []) as any[];
    if (search.trim()) {
      results = results.filter((a) => a.title?.toLowerCase().includes(search.toLowerCase()));
    }

    const all = (allNewsRes.data ?? []) as any[];
    setStats({
      total: all.length,
      published: all.filter((a) => a.is_published).length,
      drafts: all.filter((a) => !a.is_published).length,
      pending: (commentsRes.data ?? []).length,
    });
    setArticles(results);
    setPendingComments((commentsRes.data ?? []) as any[]);
    setLoading(false);
  }, [filter, search]);

  useEffect(() => { load(); }, [load]);

  async function togglePublish(id: string, current: boolean) {
    await supabase.from("news").update({ is_published: !current, published_at: !current ? new Date().toISOString() : null }).eq("id", id);
    load();
  }

  async function deleteArticle(id: string) {
    if (!confirm("Delete this article? This cannot be undone.")) return;
    await supabase.from("news").delete().eq("id", id);
    load();
  }

  async function approveComment(id: string) {
    await supabase.from("comments").update({ is_approved: true }).eq("id", id);
    load();
  }

  async function deleteComment(id: string) {
    if (!confirm("Delete this comment?")) return;
    await supabase.from("comments").delete().eq("id", id);
    load();
  }

  function formatDate(d: string | null) {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  return (
    <div className="admin-page dash-page">
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Editorial Dashboard</h1>
          <p className="dash-subtitle">Manage articles and moderate comments</p>
        </div>
        <Link href="/admin/news/create" className="admin-btn admin-btn--primary">
          <FiPlusCircle size={15} /> New Article
        </Link>
      </div>

      {/* Stats */}
      <div className="dash-stats-grid">
        {[
          { label: "Total Articles", value: stats.total, icon: FiFileText, color: "#1a73e8", bg: "rgba(26,115,232,0.12)" },
          { label: "Published", value: stats.published, icon: FiCheckCircle, color: "#16a34a", bg: "rgba(22,163,74,0.12)" },
          { label: "Drafts", value: stats.drafts, icon: FiEdit2, color: "#ca8a04", bg: "rgba(234,179,8,0.12)" },
          { label: "Pending Comments", value: stats.pending, icon: FiMessageSquare, color: "#e8282b", bg: "rgba(232,40,43,0.12)" },
        ].map((s) => (
          <div key={s.label} className="dash-stat-wrap">
            <div className="dash-stat">
              <div className="dash-stat__icon" style={{ background: s.bg, color: s.color }}>
                <s.icon size={22} />
              </div>
              <div className="dash-stat__body">
                <p className="dash-stat__value">{s.value}</p>
                <p className="dash-stat__label">{s.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-body">
        {/* Articles */}
        <div className="dash-col-main">
          <div className="dash-card">
            <div className="dash-card__header">
              <div className="dash-card__title-wrap">
                <FiFileText size={16} className="dash-card__title-icon" />
                <h2 className="dash-card__title">Articles</h2>
              </div>
            </div>
            <div className="admin-toolbar" style={{ marginBottom: "1rem" }}>
              <div className="admin-search-wrap">
                <FiSearch size={15} className="admin-search-icon" />
                <input type="search" placeholder="Search articles…" value={search} onChange={(e) => setSearch(e.target.value)} className="admin-search-input" />
              </div>
              <div className="admin-filter-tabs">
                {(["all", "published", "draft"] as const).map((f) => (
                  <button key={f} onClick={() => setFilter(f)} className={`admin-filter-tab ${filter === f ? "admin-filter-tab--active" : ""}`}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="admin-table-wrap">
              {loading ? <div className="admin-table-loading">Loading…</div> : (
                <table className="admin-table">
                  <thead>
                    <tr><th>Title</th><th>Category</th><th>Status</th><th>Date</th><th><HiFire size={13} /></th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {articles.length === 0 ? (
                      <tr><td colSpan={6} className="admin-table__empty">No articles found.</td></tr>
                    ) : articles.map((a) => (
                      <tr key={a.id}>
                        <td className="admin-table__title">
                          <Link href={`/news/${a.slug}`} target="_blank" className="admin-link">{a.title}</Link>
                        </td>
                        <td>{(a.news_categories as any)?.name ?? "—"}</td>
                        <td><span className={`admin-badge ${a.is_published ? "admin-badge--green" : "admin-badge--gray"}`}>{a.is_published ? "Published" : "Draft"}</span></td>
                        <td>{formatDate(a.published_at)}</td>
                        <td>{(a.views ?? 0).toLocaleString()}</td>
                        <td>
                          <div className="admin-actions">
                            <Link href={`/admin/news/${a.id}/edit`} className="admin-icon-btn" title="Edit"><FiEdit2 size={15} /></Link>
                            <button onClick={() => togglePublish(a.id, a.is_published)} className="admin-icon-btn" title={a.is_published ? "Unpublish" : "Publish"}>
                              {a.is_published ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                            </button>
                            <button onClick={() => deleteArticle(a.id)} className="admin-icon-btn admin-icon-btn--danger" title="Delete"><FiTrash2 size={15} /></button>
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

        {/* Pending comments sidebar */}
        <div className="dash-col-side">
          <div className="dash-card">
            <div className="dash-card__header">
              <div className="dash-card__title-wrap">
                <FiMessageSquare size={16} className="dash-card__title-icon" />
                <h2 className="dash-card__title">Pending Comments</h2>
              </div>
              <Link href="/admin/comments" className="admin-link">View all →</Link>
            </div>
            {pendingComments.length === 0 ? (
              <div className="dash-all-clear"><FiCheckCircle size={24} /><p>All clear!</p></div>
            ) : pendingComments.map((c) => (
              <div key={c.id} className="dash-comment-item" style={{ marginBottom: "0.75rem" }}>
                <div className="dash-comment-item__avatar">{c.name.charAt(0).toUpperCase()}</div>
                <div className="dash-comment-item__body">
                  <div className="dash-comment-item__header">
                    <strong>{c.name}</strong>
                    <span className="dash-comment-item__article">{(c.news as any)?.title ?? "—"}</span>
                  </div>
                  <p className="dash-comment-item__text">{c.comment}</p>
                  <div className="admin-actions" style={{ marginTop: "4px" }}>
                    <button onClick={() => approveComment(c.id)} className="admin-icon-btn admin-icon-btn--success" title="Approve"><FiCheckCircle size={14} /></button>
                    <button onClick={() => deleteComment(c.id)} className="admin-icon-btn admin-icon-btn--danger" title="Delete"><FiTrash2 size={14} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
