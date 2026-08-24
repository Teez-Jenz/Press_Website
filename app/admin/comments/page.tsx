"use client";

import { useEffect, useState, useCallback } from "react";
import { adminFetch } from "@/lib/admin-fetch";
import { FiCheck, FiTrash2, FiSearch } from "react-icons/fi";

export default function AdminCommentsPage() {
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"pending" | "approved" | "all">("pending");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ filter, search });
    const r = await adminFetch(`/api/admin/comments?${params}`);
    setComments(r.ok ? await r.json() : []);
    setLoading(false);
  }, [filter, search]);

  useEffect(() => { load(); }, [load]);

  async function approve(id: string) {
    await adminFetch("/api/admin/comments", { method: "PATCH", body: JSON.stringify({ id, is_approved: true }) });
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this comment?")) return;
    await adminFetch(`/api/admin/comments?id=${id}`, { method: "DELETE" });
    load();
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <h1 className="admin-page__title">Comments</h1>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <FiSearch size={15} className="admin-search-icon" />
          <input type="search" placeholder="Search comments…" value={search} onChange={(e) => setSearch(e.target.value)} className="admin-search-input" />
        </div>
        <div className="admin-filter-tabs">
          {(["pending", "approved", "all"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`admin-filter-tab ${filter === f ? "admin-filter-tab--active" : ""}`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          {loading ? <div className="admin-table-loading">Loading…</div> : (
            <table className="admin-table">
              <thead>
                <tr><th>Name</th><th>Comment</th><th>Article</th><th>Date</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {comments.length === 0 ? (
                  <tr><td colSpan={6} className="admin-table__empty">No comments found.</td></tr>
                ) : comments.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong><br /><span className="admin-table__sub">{c.email}</span></td>
                    <td className="admin-table__comment">{c.comment}</td>
                    <td><a href={`/news/${(c.news as any)?.slug}`} target="_blank" className="admin-link">{(c.news as any)?.title ?? "—"}</a></td>
                    <td>{formatDate(c.created_at)}</td>
                    <td><span className={`admin-badge ${c.is_approved ? "admin-badge--green" : "admin-badge--yellow"}`}>{c.is_approved ? "Approved" : "Pending"}</span></td>
                    <td>
                      <div className="admin-actions">
                        {!c.is_approved && (
                          <button onClick={() => approve(c.id)} className="admin-icon-btn admin-icon-btn--success" title="Approve">
                            <FiCheck size={15} />
                          </button>
                        )}
                        <button onClick={() => remove(c.id)} className="admin-icon-btn admin-icon-btn--danger" title="Delete">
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
