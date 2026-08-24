"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";
import type { Profile, UserRole } from "@/types/database";
import { FiSearch } from "react-icons/fi";

const ROLES: UserRole[] = ["admin", "editor", "author"];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const r = await adminFetch("/api/admin/users");
    setUsers(r.ok ? await r.json() : []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function updateRole(id: string, role: UserRole) {
    setSaving(id);
    await adminFetch("/api/admin/users", { method: "PATCH", body: JSON.stringify({ id, role }) });
    setSaving(null);
    load();
  }

  async function toggleActive(id: string, current: boolean) {
    setSaving(id);
    await adminFetch("/api/admin/users", { method: "PATCH", body: JSON.stringify({ id, is_active: !current }) });
    setSaving(null);
    load();
  }

  const filtered = users.filter((u) => {
    const s = search.toLowerCase();
    return !s || (u.full_name ?? "").toLowerCase().includes(s) || (u.display_name ?? "").toLowerCase().includes(s);
  });

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <h1 className="admin-page__title">Users</h1>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <FiSearch size={15} className="admin-search-icon" />
          <input type="search" placeholder="Search users…" value={search} onChange={(e) => setSearch(e.target.value)} className="admin-search-input" />
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          {loading ? <div className="admin-table-loading">Loading…</div> : (
            <table className="admin-table">
              <thead>
                <tr><th>Name</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={5} className="admin-table__empty">No users found.</td></tr>
                ) : filtered.map((u) => (
                  <tr key={u.id} className={saving === u.id ? "admin-table__row--saving" : ""}>
                    <td>
                      <strong>{u.display_name ?? u.full_name ?? "—"}</strong>
                      {u.full_name && u.display_name && <br />}
                      {u.display_name && <span className="admin-table__sub">{u.full_name}</span>}
                    </td>
                    <td>
                      <select
                        value={u.role}
                        onChange={(e) => updateRole(u.id, e.target.value as UserRole)}
                        className="admin-form__select admin-form__select--sm"
                        disabled={saving === u.id}
                      >
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td>
                      <span className={`admin-badge ${u.is_active ? "admin-badge--green" : "admin-badge--red"}`}>
                        {u.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>{formatDate(u.created_at)}</td>
                    <td>
                      <button
                        onClick={() => toggleActive(u.id, u.is_active)}
                        className={`admin-btn admin-btn--sm ${u.is_active ? "admin-btn--secondary" : "admin-btn--primary"}`}
                        disabled={saving === u.id}
                      >
                        {u.is_active ? "Deactivate" : "Activate"}
                      </button>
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
