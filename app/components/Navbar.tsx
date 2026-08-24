"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "../../lib/supabase";
import type { School, NewsCategory, Profile } from "../../types/database";
import {
  FaXTwitter,
  FaLinkedinIn,
  FaInstagram,
} from "react-icons/fa6";
import {
  FiUser,
  FiShuffle,
  FiMoon,
  FiSun,
  FiMenu,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiLogIn,
  FiSettings,
  FiLogOut,
  FiLayout,
} from "react-icons/fi";

const BREAKING_NEWS = [
  "UI Holds 609th Inaugural Lecture, Professor Owoeye Delivers Lecture on Human Brain",
  "Senate approves new budget proposal amid economic concerns",
  "Local community center receives major renovation grant",
  "Tech giant announces expansion into renewable energy sector",
];

// ── Component ─────────────────────────────────────────────────────────────────

export default function Navbar() {
  const [school, setSchool] = useState<School | null>(null);
  const [categories, setCategories] = useState<NewsCategory[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [currentNewsIndex, setCurrentNewsIndex] = useState(0);
  const [isDark, setIsDark] = useState(false);
  const [activeLink, setActiveLink] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerSearch, setDrawerSearch] = useState("");
  const profileRef = useRef<HTMLDivElement>(null);

  // Fetch school + categories + auth session
  useEffect(() => {
    async function fetchData() {
      const [schoolRes, catRes, { data: { session } }] = await Promise.all([
        supabase.from("school").select("*").single(),
        supabase
          .from("news_categories")
          .select("*")
          .eq("is_active", true)
          .order("display_order", { ascending: true }),
        supabase.auth.getSession(),
      ]);
      if (schoolRes.data) setSchool(schoolRes.data as School);
      if (catRes.data) setCategories(catRes.data as NewsCategory[]);

      if (session) {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        if (data) setProfile(data as Profile);
      }
    }
    fetchData();
  }, []);

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Set active link from pathname
  useEffect(() => {
    const path = window.location.pathname;
    const match = path.match(/\/news\/category\/([^/]+)/);
    if (match) setActiveLink(match[1]);
    else if (path === "/") setActiveLink("home");
  }, []);

  // Format date
  const today = new Date();
  const dateStr = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const goNext = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentNewsIndex((i) => (i + 1) % BREAKING_NEWS.length);
      setIsAnimating(false);
    }, 300);
  };

  const goPrev = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentNewsIndex((i) => (i - 1 + BREAKING_NEWS.length) % BREAKING_NEWS.length);
      setIsAnimating(false);
    }, 300);
  };

  useEffect(() => {
    const timer = setInterval(goNext, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawerOpen]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    setProfile(null);
    setProfileOpen(false);
  }

  const allNavLinks = [
    { label: "Home", href: "/", slug: "home" },
    ...categories.map((c) => ({
      label: c.name,
      href: `/news/category/${c.slug}`,
      slug: c.slug,
    })),
  ];

  const filteredLinks = allNavLinks.filter((l) =>
    l.label.toLowerCase().includes(drawerSearch.toLowerCase())
  );

  const displayName = profile?.display_name ?? profile?.full_name ?? null;
  const initials = displayName?.charAt(0).toUpperCase() ?? null;

  return (
    <>
      <header className="navbar-root">
        {/* ── Top bar ────────────────────────────────────────────── */}
        <div className="top-bar">
          <span className="top-bar__date">{dateStr}</span>

          <div className="ticker-wrap">
            <span className="ticker-label">Breaking News</span>
            <div className="ticker-text-wrap">
              <p
                className={`ticker-text ${isAnimating ? "ticker-text--exit" : "ticker-text--enter"}`}
                key={currentNewsIndex}
              >
                {BREAKING_NEWS[currentNewsIndex]}
              </p>
            </div>
            <div className="ticker-controls">
              <button onClick={goPrev} aria-label="Previous news" className="ticker-btn">
                <FiChevronLeft size={13} />
              </button>
              <button onClick={goNext} aria-label="Next news" className="ticker-btn">
                <FiChevronRight size={13} />
              </button>
            </div>
          </div>

          <div className="top-bar__icons">
            {school?.instagram && (
              <a href={school.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="icon-link">
                <FaInstagram size={14} />
              </a>
            )}
            {school?.twitter && (
              <a href={school.twitter} target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="icon-link">
                <FaXTwitter size={14} />
              </a>
            )}
            {!school?.instagram && !school?.twitter && (
              <>
                <a href="#" aria-label="Twitter / X" className="icon-link"><FaXTwitter size={14} /></a>
                <a href="#" aria-label="LinkedIn" className="icon-link"><FaLinkedinIn size={14} /></a>
                <a href="#" aria-label="Instagram" className="icon-link"><FaInstagram size={14} /></a>
              </>
            )}

            {/* ── Profile icon / dropdown ────────────────────────── */}
            <div className="nav-profile-wrap" ref={profileRef}>
              <button
                id="nav-profile-btn"
                aria-label={profile ? "Account menu" : "Login"}
                aria-expanded={profileOpen}
                className={`icon-link nav-profile-btn ${profile ? "nav-profile-btn--authed" : ""}`}
                onClick={() => profile ? setProfileOpen((o) => !o) : (window.location.href = "/login")}
              >
                {profile && initials ? (
                  <span className="nav-profile-avatar">{initials}</span>
                ) : (
                  <FiUser size={14} />
                )}
              </button>

              {profile && profileOpen && (
                <div className="nav-profile-dropdown" role="menu">
                  <div className="nav-profile-dropdown__header">
                    <div className="nav-profile-dropdown__avatar">{initials}</div>
                    <div>
                      <p className="nav-profile-dropdown__name">{displayName}</p>
                      <p className="nav-profile-dropdown__role">{profile.role}</p>
                    </div>
                  </div>
                  <div className="nav-profile-dropdown__divider" />
                  <Link
                    href="/admin"
                    className="nav-profile-dropdown__item"
                    onClick={() => setProfileOpen(false)}
                    role="menuitem"
                  >
                    <FiLayout size={14} /> Dashboard
                  </Link>
                  <Link
                    href="/admin/settings"
                    className="nav-profile-dropdown__item"
                    onClick={() => setProfileOpen(false)}
                    role="menuitem"
                  >
                    <FiSettings size={14} /> Settings
                  </Link>
                  <div className="nav-profile-dropdown__divider" />
                  <button
                    onClick={handleSignOut}
                    className="nav-profile-dropdown__item nav-profile-dropdown__item--danger"
                    role="menuitem"
                  >
                    <FiLogOut size={14} /> Sign Out
                  </button>
                </div>
              )}

              {/* Guest — show login link tooltip hint */}
              {!profile && (
                <Link href="/login" className="nav-profile-login-hint" tabIndex={-1} aria-hidden="true">
                  Staff Login
                </Link>
              )}
            </div>

            <button aria-label="Shuffle" className="icon-link"><FiShuffle size={14} /></button>
            <button
              aria-label="Toggle dark mode"
              className="icon-link"
              onClick={() => setIsDark((d) => !d)}
            >
              {isDark ? <FiSun size={14} /> : <FiMoon size={14} />}
            </button>
          </div>
        </div>

        {/* ── Main nav ───────────────────────────────────────────── */}
        <nav className="main-nav">
          {/* Logo / School name */}
          <Link href="/" className="nav-logo" aria-label="Home">
            {school?.logo_url ? (
              <Image
                src={school.logo_url}
                alt={school.name}
                width={52}
                height={52}
                className="nav-logo__img"
                priority
              />
            ) : (
              <FallbackLogo />
            )}
          </Link>

          {/* Nav links — driven by DB categories */}
          <ul className="nav-links" role="list">
            <li>
              <Link
                href="/"
                id="nav-home"
                className={`nav-link ${activeLink === "home" ? "nav-link--active" : ""}`}
                onClick={() => setActiveLink("home")}
              >
                Home
                {activeLink === "home" && <span className="nav-link__indicator" />}
              </Link>
            </li>
            {categories.map((cat) => {
              const isActive = activeLink === cat.slug;
              return (
                <li key={cat.id}>
                  <Link
                    href={`/news/category/${cat.slug}`}
                    id={`nav-${cat.slug}`}
                    className={`nav-link ${isActive ? "nav-link--active" : ""}`}
                    onClick={() => setActiveLink(cat.slug)}
                  >
                    {cat.name}
                    {isActive && <span className="nav-link__indicator" />}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right icons */}
          <div className="nav-actions">
            <button
              id="nav-hamburger"
              aria-label="Open menu"
              className="nav-action-btn"
              onClick={() => setDrawerOpen(true)}
            >
              <FiMenu size={20} />
            </button>
            <button aria-label="Search" className="nav-action-btn">
              <FiSearch size={20} />
            </button>
          </div>
        </nav>
      </header>

      {/* ── Mobile Drawer ────────────────────────────────────────── */}
      <div
        className={`drawer-backdrop ${drawerOpen ? "drawer-backdrop--open" : ""}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`drawer ${drawerOpen ? "drawer--open" : ""}`}
        aria-label="Navigation menu"
        role="dialog"
        aria-modal="true"
      >
        <div className="drawer-header">
          <button
            id="drawer-close"
            aria-label="Close menu"
            className="drawer-close"
            onClick={() => setDrawerOpen(false)}
          >
            <FiX size={22} />
          </button>
        </div>

        <div className="drawer-search-wrap">
          <input
            type="search"
            placeholder="Search sections…"
            value={drawerSearch}
            onChange={(e) => setDrawerSearch(e.target.value)}
            className="drawer-search-input"
            aria-label="Search sections"
          />
          <button className="drawer-search-btn" aria-label="Search">
            <FiSearch size={16} />
          </button>
        </div>

        <ul className="drawer-nav-list" role="list">
          {filteredLinks.map((link) => {
            const isActive = activeLink === link.slug;
            return (
              <li key={link.slug} className="drawer-nav-item">
                <Link
                  href={link.href}
                  id={`drawer-nav-${link.slug}`}
                  className={`drawer-nav-link ${isActive ? "drawer-nav-link--active" : ""}`}
                  onClick={() => {
                    setActiveLink(link.slug);
                    setDrawerOpen(false);
                  }}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Drawer profile section */}
        {profile ? (
          <div className="drawer-profile">
            <div className="drawer-profile__user">
              <div className="drawer-profile__avatar">{initials}</div>
              <div>
                <p className="drawer-profile__name">{displayName}</p>
                <p className="drawer-profile__role">{profile.role}</p>
              </div>
            </div>
            <Link href="/admin" className="drawer-profile__link" onClick={() => setDrawerOpen(false)}>
              <FiLayout size={15} /> Go to Dashboard
            </Link>
            <button onClick={handleSignOut} className="drawer-profile__signout">
              <FiLogOut size={15} /> Sign Out
            </button>
          </div>
        ) : (
          <div className="drawer-profile">
            <Link href="/login" className="drawer-profile__link" onClick={() => setDrawerOpen(false)}>
              <FiLogIn size={15} /> Staff Login
            </Link>
          </div>
        )}

        <div className="drawer-social">
          {school?.instagram && (
            <a href={school.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="drawer-social-link">
              <FaInstagram size={16} />
            </a>
          )}
          {school?.twitter && (
            <a href={school.twitter} target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="drawer-social-link">
              <FaXTwitter size={16} />
            </a>
          )}
          {!school?.instagram && !school?.twitter && (
            <>
              <a href="#" aria-label="Twitter" className="drawer-social-link"><FaXTwitter size={16} /></a>
              <a href="#" aria-label="LinkedIn" className="drawer-social-link"><FaLinkedinIn size={16} /></a>
              <a href="#" aria-label="Instagram" className="drawer-social-link"><FaInstagram size={16} /></a>
            </>
          )}
        </div>
      </aside>
    </>
  );
}

// Fallback logo when no school logo_url is set
function FallbackLogo() {
  return (
    <svg viewBox="0 0 90 70" style={{ width: 52, height: 52 }} xmlns="http://www.w3.org/2000/svg">
      <path d="M15 15 Q15 45 35 50 Q55 55 60 40" fill="none" stroke="#2eafd4" strokeWidth="5" strokeLinecap="round" />
      <circle cx="62" cy="37" r="8" fill="none" stroke="#2eafd4" strokeWidth="4" />
      <line x1="15" y1="15" x2="10" y2="8" stroke="#2eafd4" strokeWidth="4" strokeLinecap="round" />
      <line x1="28" y1="12" x2="33" y2="5" stroke="#2eafd4" strokeWidth="4" strokeLinecap="round" />
      <rect x="42" y="10" width="6" height="30" rx="3" fill="#f97316" />
      <circle cx="45" cy="42" r="5" fill="#f97316" />
      <rect x="43.5" y="22" width="3" height="18" rx="1.5" fill="#fde68a" />
    </svg>
  );
}
