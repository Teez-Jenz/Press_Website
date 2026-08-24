"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  FiPlusCircle, FiEdit2, FiFileText, FiEye,
  FiCheckCircle, FiClock, FiAlertCircle,
} from "react-icons/fi";
import { HiFire } from "react-icons/hi";

/**
 * Author Dashboard
 * Authors can: create articles and edit their OWN unpublished articles.
 * They CANNOT publish, moderate comments, or manage anything else.
 */
export default function AuthorDashboard() {
  const [myArticles, setMyArticles] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0, totalViews: 0 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { setLoading(false); return; }

    const { data } = await supabase
      .from("news")
      .select("id, title, slug, is_published, published_at, views, comments_count, news_categories(name)")
      .eq("author_id", session.user.id)
      .order("created_at", { ascending: false });

    const articles = (data ?? []) as any[];
    const totalViews = articles.reduce((s, a) => s + (a.views ?? 0), 0);
    setStats({
      total: articles.length,
      published: articles.filter((a) => a.is_published).length,
      drafts: articles.filter((a) => !a.is_published).length,
      totalViews,
    });
    setMyArticles(articles);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function formatDate(d: string | null) {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  return (
    <div className="admin-page dash-page">
      <div className="dash-header">
        <div>
          <h1 className="dash-title">My Articles</h1>
          <p className="dash-subtitle">Create and manage your drafts</p>
        </div>
        <Link href="/admin/news/create" className="admin-btn admin-btn--primary" id="author-new-article-btn">
          <FiPlusCircle size={15} /> New Article
        </Link>
      </div>

      {/* Stats */}
      <div className="dash-stats-grid">
        {[
          { label: "My Articles", value: stats.total, icon: FiFileText, color: "#1a73e8", bg: "rgba(26,115,232,0.12)" },
          { label: "Published", value: stats.published, icon: FiCheckCircle, color: "#16a34a", bg: "rgba(22,163,74,0.12)" },
          { label: "Drafts", value: stats.drafts, icon: FiClock, color: "#ca8a04", bg: "rgba(234,179,8,0.12)" },
          { label: "Total Views", value: stats.totalViews.toLocaleString(), icon: HiFire, color: "#e8282b", bg: "rgba(232,40,43,0.12)" },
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

      {/* Info banner */}
      <div className="author-info-banner">
        <FiAlertCircle size={16} />
        <p>Articles you submit will be reviewed and published by an editor. You can only edit your own <strong>unpublished</strong> drafts.</p>
      </div>

      {/* Articles list */}
      <div className="dash-card">
        <div className="dash-card__header">
          <div className="dash-card__title-wrap">
            <FiFileText size={16} className="dash-card__title-icon" />
            <h2 className="dash-card__title">My Articles</h2>
          </div>
        </div>
        <div className="admin-table-wrap">
          {loading ? (
            <div className="admin-table-loading">Loading your articles…</div>
          ) : myArticles.length === 0 ? (
            <div className="author-empty-state">
              <FiFileText size={40} />
              <h3>No articles yet</h3>
              <p>Start writing your first article.</p>
              <Link href="/admin/news/create" className="admin-btn admin-btn--primary">
                <FiPlusCircle size={15} /> Write First Article
              </Link>
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr><th>Title</th><th>Category</th><th>Status</th><th>Published</th><th><FiEye size={13} /></th><th>Actions</th></tr>
              </thead>
              <tbody>
                {myArticles.map((a) => (
                  <tr key={a.id}>
                    <td className="admin-table__title">
                      {a.is_published ? (
                        <Link href={`/news/${a.slug}`} target="_blank" className="admin-link">{a.title}</Link>
                      ) : (
                        <span>{a.title}</span>
                      )}
                    </td>
                    <td>{(a.news_categories as any)?.name ?? "—"}</td>
                    <td>
                      <span className={`admin-badge ${a.is_published ? "admin-badge--green" : "admin-badge--gray"}`}>
                        {a.is_published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td>{formatDate(a.published_at)}</td>
                    <td>{(a.views ?? 0).toLocaleString()}</td>
                    <td>
                      {/* Authors can only edit their own unpublished articles */}
                      {!a.is_published ? (
                        <Link href={`/admin/news/${a.id}/edit`} className="admin-icon-btn" title="Edit draft">
                          <FiEdit2 size={15} />
                        </Link>
                      ) : (
                        <span className="author-published-note">
                          <FiCheckCircle size={14} /> Published
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Writing tips */}
      <div className="author-tips-grid">
        <div className="author-tip-card">
          <div className="author-tip-card__icon">✍️</div>
          <h3>Writing Tips</h3>
          <ul>
            <li>Write a compelling headline that summarises the story</li>
            <li>Start with the most important information (inverted pyramid)</li>
            <li>Keep paragraphs short — 2–3 sentences max</li>
            <li>Always add an excerpt for article card previews</li>
          </ul>
        </div>
        <div className="author-tip-card">
          <div className="author-tip-card__icon">📸</div>
          <h3>Images</h3>
          <ul>
            <li>Use a high-quality featured image (minimum 900 × 500px)</li>
            <li>Add descriptive alt text for accessibility</li>
            <li>Use images from the school media library where possible</li>
            <li>Avoid using copyrighted images without permission</li>
          </ul>
        </div>
        <div className="author-tip-card">
          <div className="author-tip-card__icon">🚀</div>
          <h3>Getting Published</h3>
          <ul>
            <li>Save your article as a draft when ready</li>
            <li>An editor will review and publish it</li>
            <li>You can continue editing a draft until it's published</li>
            <li>Contact an editor if your article needs urgent publishing</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
