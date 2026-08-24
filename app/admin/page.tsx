"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminFetch } from "@/lib/admin-fetch";
import {
  FiFileText, FiEye, FiMessageSquare, FiPlusCircle,
  FiEdit2, FiArrowUpRight, FiStar, FiAlertCircle,
  FiTrendingUp, FiBookOpen, FiCheckCircle,
} from "react-icons/fi";
import { HiFire } from "react-icons/hi";

function StatCard({ label, value, icon: Icon, color, bg, sub, href }: {
  label: string; value: string | number; icon: React.ElementType;
  color: string; bg: string; sub?: string; href?: string;
}) {
  const inner = (
    <div className="dash-stat">
      <div className="dash-stat__icon" style={{ background: bg, color }}><Icon size={22} /></div>
      <div className="dash-stat__body">
        <p className="dash-stat__value">{value}</p>
        <p className="dash-stat__label">{label}</p>
        {sub && <p className="dash-stat__sub">{sub}</p>}
      </div>
      {href && <div className="dash-stat__arrow"><FiArrowUpRight size={16} /></div>}
    </div>
  );
  if (href) return <Link href={href} className="dash-stat-wrap dash-stat-wrap--link">{inner}</Link>;
  return <div className="dash-stat-wrap">{inner}</div>;
}

function Bar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="dash-bar">
      <div className="dash-bar__fill" style={{ width: `${Math.max(pct, 2)}%`, background: color }} />
    </div>
  );
}

const COLORS = ["#1a73e8", "#16a34a", "#e8282b", "#ca8a04", "#7c3aed", "#0891b2"];

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch("/api/admin/stats")
      .then(async (r) => {
        if (!r.ok) {
          const j = await r.json().catch(() => ({}));
          throw new Error(j.error ?? `HTTP ${r.status}`);
        }
        return r.json();
      })
      .then((d) => { setData(d); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, []);

  function formatDate(d: string | null) {
    if (!d) return "Draft";
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  if (loading) return (
    <div className="admin-page dash-page">
      <div className="dash-skeleton-header skeleton" />
      <div className="dash-skeleton-stats">{[...Array(4)].map((_, i) => <div key={i} className="dash-stat-skeleton skeleton" />)}</div>
      <div className="dash-skeleton-body">
        <div className="dash-skeleton-main skeleton" />
        <div className="dash-skeleton-side"><div className="dash-skeleton-widget skeleton" /><div className="dash-skeleton-widget skeleton" /></div>
      </div>
    </div>
  );

  if (error) return (
    <div className="admin-page dash-page">
      <div className="admin-error-banner">
        <FiAlertCircle size={20} />
        <div>
          <strong>Could not load dashboard data</strong>
          <p>{error}</p>
          {error.includes("SERVICE_ROLE") && (
            <p className="admin-error-hint">
              Go to <strong>Supabase → Project Settings → API</strong>, copy the <strong>service_role</strong> key, then add to <code>.env.local</code>:<br />
              <code>SUPABASE_SERVICE_ROLE_KEY=your_key_here</code><br />
              Then restart the dev server.
            </p>
          )}
        </div>
      </div>
    </div>
  );

  const { stats, recentArticles, pendingComments, topArticles, categoryBreakdown } = data;
  const publishedPct = stats.total ? Math.round((stats.published / stats.total) * 100) : 0;
  const maxCat = Math.max(...(categoryBreakdown ?? []).map((c: any) => c.count), 1);

  return (
    <div className="admin-page dash-page">
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Dashboard</h1>
          <p className="dash-subtitle">{stats.published} published · {stats.totalViews.toLocaleString()} total views</p>
        </div>
        <Link href="/admin/news/create" className="admin-btn admin-btn--primary" id="dash-new-article-btn">
          <FiPlusCircle size={15} /> New Article
        </Link>
      </div>

      <div className="dash-stats-grid">
        <StatCard label="Total Articles" value={stats.total} icon={FiFileText} color="#1a73e8" bg="rgba(26,115,232,0.12)" sub={`${stats.drafts} drafts`} href="/admin/news" />
        <StatCard label="Published" value={stats.published} icon={FiCheckCircle} color="#16a34a" bg="rgba(22,163,74,0.12)" sub={`${publishedPct}% of total`} href="/admin/news" />
        <StatCard label="Total Views" value={stats.totalViews.toLocaleString()} icon={HiFire} color="#e8282b" bg="rgba(232,40,43,0.12)" sub="across all articles" />
        <StatCard label="Pending Comments" value={stats.pendingComments} icon={FiMessageSquare} color="#ca8a04" bg="rgba(234,179,8,0.12)" sub={`${stats.published} published`} href="/admin/comments" />
      </div>

      <div className="dash-body">
        <div className="dash-col-main">
          {/* Recent articles */}
          <div className="dash-card">
            <div className="dash-card__header">
              <div className="dash-card__title-wrap"><FiBookOpen size={16} className="dash-card__title-icon" /><h2 className="dash-card__title">Recent Articles</h2></div>
              <Link href="/admin/news" className="admin-link">View all →</Link>
            </div>
            <div className="dash-article-list">
              {recentArticles.length === 0 ? (
                <p className="dash-empty">No articles yet. <Link href="/admin/news/create" className="admin-link">Create one.</Link></p>
              ) : recentArticles.map((a: any) => (
                <div key={a.id} className="dash-article-row">
                  <div className="dash-article-row__info">
                    <span className={`admin-badge ${a.is_published ? "admin-badge--green" : "admin-badge--gray"}`}>{a.is_published ? "Published" : "Draft"}</span>
                    {a.is_featured && <span className="dash-featured-pill"><FiStar size={10} /> Featured</span>}
                  </div>
                  <div className="dash-article-row__title">
                    <Link href={`/admin/news/${a.id}/edit`} className="dash-article-row__link">{a.title}</Link>
                    <span className="dash-article-row__cat">{a.news_categories?.name ?? "—"}</span>
                  </div>
                  <div className="dash-article-row__meta">
                    <span><FiEye size={12} /> {(a.views ?? 0).toLocaleString()}</span>
                    <span><FiMessageSquare size={12} /> {a.comments_count ?? 0}</span>
                    <span className="dash-article-row__date">{formatDate(a.published_at)}</span>
                  </div>
                  <Link href={`/admin/news/${a.id}/edit`} className="dash-article-row__edit" title="Edit"><FiEdit2 size={14} /></Link>
                </div>
              ))}
            </div>
          </div>

          {/* Top by views */}
          <div className="dash-card">
            <div className="dash-card__header">
              <div className="dash-card__title-wrap"><HiFire size={16} className="dash-card__title-icon" style={{ color: "#e8282b" }} /><h2 className="dash-card__title">Top Articles by Views</h2></div>
            </div>
            <div className="dash-top-list">
              {topArticles.length === 0 ? <p className="dash-empty">No published articles yet.</p> : topArticles.map((a: any, i: number) => {
                const max = topArticles[0]?.views ?? 1;
                return (
                  <div key={a.id} className="dash-top-item">
                    <span className="dash-top-item__rank">{i + 1}</span>
                    <div className="dash-top-item__body">
                      <div className="dash-top-item__header">
                        <Link href={`/news/${a.slug}`} target="_blank" className="dash-top-item__title">{a.title}</Link>
                        <span className="dash-top-item__views"><HiFire size={12} /> {(a.views ?? 0).toLocaleString()}</span>
                      </div>
                      <Bar pct={(a.views / max) * 100} color={COLORS[i % COLORS.length]} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="dash-col-side">
          {/* Category breakdown */}
          <div className="dash-card">
            <div className="dash-card__header">
              <div className="dash-card__title-wrap"><FiTrendingUp size={16} className="dash-card__title-icon" /><h2 className="dash-card__title">Articles by Category</h2></div>
            </div>
            {categoryBreakdown.length === 0 ? <p className="dash-empty">No data yet.</p> : (
              <div className="dash-cat-list">
                {categoryBreakdown.map((cat: any, i: number) => (
                  <div key={cat.name} className="dash-cat-item">
                    <div className="dash-cat-item__header">
                      <span className="dash-cat-item__dot" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="dash-cat-item__name">{cat.name}</span>
                      <span className="dash-cat-item__count">{cat.count}</span>
                    </div>
                    <Bar pct={(cat.count / maxCat) * 100} color={COLORS[i % COLORS.length]} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending comments */}
          <div className="dash-card">
            <div className="dash-card__header">
              <div className="dash-card__title-wrap"><FiAlertCircle size={16} className="dash-card__title-icon" style={{ color: "#ca8a04" }} /><h2 className="dash-card__title">Pending Comments</h2></div>
              <Link href="/admin/comments" className="admin-link">View all →</Link>
            </div>
            {pendingComments.length === 0 ? (
              <div className="dash-all-clear"><FiCheckCircle size={24} /><p>All comments reviewed!</p></div>
            ) : (
              <div className="dash-comment-list">
                {pendingComments.map((c: any) => (
                  <div key={c.id} className="dash-comment-item">
                    <div className="dash-comment-item__avatar">{c.name.charAt(0).toUpperCase()}</div>
                    <div className="dash-comment-item__body">
                      <div className="dash-comment-item__header"><strong>{c.name}</strong><span className="dash-comment-item__article">{c.news?.title ?? "—"}</span></div>
                      <p className="dash-comment-item__text">{c.comment}</p>
                    </div>
                  </div>
                ))}
                <Link href="/admin/comments" className="dash-view-comments-btn">
                  Review {stats.pendingComments} pending comment{stats.pendingComments !== 1 ? "s" : ""} →
                </Link>
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="dash-card">
            <h2 className="dash-card__title">Quick Actions</h2>
            <div className="dash-quick-actions">
              <Link href="/admin/news/create" className="dash-quick-btn" id="dash-quick-create"><FiPlusCircle size={18} /><span>New Article</span></Link>
              <Link href="/admin/comments" className="dash-quick-btn" id="dash-quick-comments"><FiMessageSquare size={18} /><span>Moderate Comments</span></Link>
              <Link href="/admin/categories" className="dash-quick-btn" id="dash-quick-categories"><FiFileText size={18} /><span>Manage Categories</span></Link>
              <Link href="/admin/users" className="dash-quick-btn" id="dash-quick-users"><FiStar size={18} /><span>Manage Users</span></Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
