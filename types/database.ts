// ── School ────────────────────────────────────────────────────

export interface School {
  id: string;
  name: string;
  motto: string | null;
  description: string | null;
  logo_url: string | null;
  hero_image_url: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  youtube: string | null;
  created_at: string;
  updated_at: string;
}

// ── Categories ────────────────────────────────────────────────

export interface NewsCategory {
  id: string;
  name: string;
  slug: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

// ── Profiles ──────────────────────────────────────────────────

export type UserRole = "admin" | "editor" | "author";

export interface Profile {
  id: string;
  full_name: string | null;
  display_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ── News ──────────────────────────────────────────────────────

export interface News {
  id: string;
  category_id: string | null;
  author_id: string | null;
  /** Legacy text field – kept until all articles have author_id */
  author: string | null;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  published_at: string | null;
  views: number;
  comments_count: number;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  // Joined relations
  news_categories?: NewsCategory | null;
  profiles?: Profile | null;
}

// ── Comments ──────────────────────────────────────────────────

export interface Comment {
  id: string;
  news_id: string;
  name: string;
  email: string;
  comment: string;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
}

// ── Article Views ─────────────────────────────────────────────

export interface ArticleView {
  id: string;
  news_id: string;
  viewer_ip: string | null;
  created_at: string;
}
