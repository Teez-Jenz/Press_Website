"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/types/database";
import {
  FiHome,
  FiFileText,
  FiTag,
  FiMessageSquare,
  FiUsers,
  FiSettings,
  FiImage,
  FiLogOut,
  FiMenu,
  FiX,
} from "react-icons/fi";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: FiHome, exact: true },
  { href: "/admin/news", label: "Articles", icon: FiFileText },
  { href: "/admin/categories", label: "Categories", icon: FiTag },
  { href: "/admin/comments", label: "Comments", icon: FiMessageSquare },
  { href: "/admin/users", label: "Users", icon: FiUsers, adminOnly: true },
  { href: "/admin/media", label: "Media", icon: FiImage },
  { href: "/admin/settings", label: "Settings", icon: FiSettings, adminOnly: true },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (!data) {
        router.replace("/login");
        return;
      }

      const p = data as Profile;
      if (!p.is_active) {
        await supabase.auth.signOut();
        router.replace("/login");
        return;
      }

      setProfile(p);
      setLoading(false);

      // Redirect each role to their own home if landing on /admin directly
      if (typeof window !== "undefined" && window.location.pathname === "/admin") {
        if (p.role === "editor") router.replace("/admin/editor");
        else if (p.role === "author") router.replace("/admin/author");
      }
    }

    checkAuth();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-loading__spinner" />
        <p>Verifying access…</p>
      </div>
    );
  }

  const visibleNav = NAV.filter((n) => !n.adminOnly || profile?.role === "admin");

  function isActive(nav: typeof NAV[0]) {
    if (nav.exact) return pathname === nav.href;
    return pathname.startsWith(nav.href);
  }

  return (
    <div className="admin-shell">
      {/* ── Sidebar ────────────────────────────────────────────── */}
      <aside className={`admin-sidebar ${sidebarOpen ? "admin-sidebar--open" : ""}`}>
        <div className="admin-sidebar__brand">
          <Link href="/" className="admin-sidebar__logo">
            <span className="admin-sidebar__logo-text">The Press</span>
            <span className="admin-sidebar__logo-badge">Admin</span>
          </Link>
          <button
            className="admin-sidebar__close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <FiX size={18} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                id={`admin-nav-${item.label.toLowerCase()}`}
                className={`admin-nav__item ${isActive(item) ? "admin-nav__item--active" : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar__footer">
          <div className="admin-sidebar__user">
            <div className="admin-sidebar__avatar">
              {(profile?.display_name ?? profile?.full_name ?? "?").charAt(0).toUpperCase()}
            </div>
            <div className="admin-sidebar__user-info">
              <span className="admin-sidebar__user-name">
                {profile?.display_name ?? profile?.full_name ?? "Staff"}
              </span>
              <span className="admin-sidebar__user-role">{profile?.role}</span>
            </div>
          </div>
          <button onClick={handleLogout} className="admin-logout-btn" aria-label="Sign out">
            <FiLogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Backdrop on mobile */}
      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Main content ───────────────────────────────────────── */}
      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-topbar__hamburger"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <FiMenu size={20} />
          </button>
          <div className="admin-topbar__right">
            <Link href="/" className="admin-topbar__view-site" target="_blank">
              View Site ↗
            </Link>
          </div>
        </header>
        <div className="admin-content">
          {children}
        </div>
      </div>
    </div>
  );
}
