import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import type { School, NewsCategory, News, Comment } from "../../../types/database";
import Navbar from "../../components/Navbar";
import { Footer } from "../../components/Footer";
import { CommentList } from "../../components/CommentList";
import { CommentForm } from "../../components/CommentForm";
import { NewsCard } from "../../components/NewsCard";
import { ArticleViewTracker } from "../../components/ArticleViewTracker";
import { ErrorMessage } from "../../components/ErrorMessage";
import { FiUser, FiCalendar, FiMessageSquare, FiChevronRight } from "react-icons/fi";
import { HiFire } from "react-icons/hi";

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { data } = await supabase
    .from("news")
    .select("title, excerpt")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();
  const d = data as { title: string; excerpt: string | null } | null;
  return {
    title: d?.title ?? "Article",
    description: d?.excerpt ?? "",
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;

  const [schoolRes, catRes, articleRes] = await Promise.all([
    supabase.from("school").select("*").single(),
    supabase
      .from("news_categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("news")
      .select(`
        *,
        profiles (
          id,
          full_name,
          display_name,
          avatar_url,
          role
        ),
        news_categories (
          id,
          name,
          slug
        )
      `)
      .eq("slug", slug)
      .eq("is_published", true)
      .single(),
  ]);

  if (!articleRes.data || articleRes.error) notFound();

  const article = articleRes.data as News;
  const school = (schoolRes.data ?? null) as School | null;
  const categories = (catRes.data ?? []) as NewsCategory[];
  const category = article.news_categories ?? null;
  const authorProfile = article.profiles ?? null;

  // Resolve display name: prefer profiles, fall back to legacy author text
  const authorName = authorProfile?.display_name ?? authorProfile?.full_name ?? article.author ?? null;

  // Fetch approved comments + related articles in parallel
  const [commentsRes, relatedRes] = await Promise.all([
    supabase
      .from("comments")
      .select("*")
      .eq("news_id", article.id)
      .eq("is_approved", true)
      .order("created_at", { ascending: true }),
    category
      ? supabase
          .from("news")
          .select(`*, news_categories(id, name, slug)`)
          .eq("category_id", category.id)
          .eq("is_published", true)
          .neq("id", article.id)
          .order("published_at", { ascending: false })
          .limit(3)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const comments = (commentsRes.data ?? []) as Comment[];
  const related = (relatedRes.data ?? []) as News[];

  return (
    <>
      <Navbar />
      {/* Client component that calls record_article_view RPC */}
      <ArticleViewTracker articleId={article.id} />

      <main className="site-main">
        <div className="article-container">

          {/* ── Breadcrumb ──────────────────────────────────────── */}
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/" className="breadcrumb__link">Home</Link>
            <FiChevronRight size={13} className="breadcrumb__sep" />
            {category && (
              <>
                <Link href={`/news/category/${category.slug}`} className="breadcrumb__link">
                  {category.name}
                </Link>
                <FiChevronRight size={13} className="breadcrumb__sep" />
              </>
            )}
            <span className="breadcrumb__current">{article.title}</span>
          </nav>

          {/* ── Article header ───────────────────────────────────── */}
          <header className="article-header">
            {category && (
              <Link href={`/news/category/${category.slug}`} className="article-category-badge">
                {category.name}
              </Link>
            )}
            <h1 className="article-title">{article.title}</h1>
            {article.excerpt && (
              <p className="article-excerpt">{article.excerpt}</p>
            )}
            <div className="article-meta">
              {/* Author — with avatar if available */}
              {(authorProfile || authorName) && (
                <span className="article-meta__item article-meta__author">
                  {authorProfile?.avatar_url ? (
                    <Image
                      src={authorProfile.avatar_url}
                      alt={authorName ?? "Author"}
                      width={22}
                      height={22}
                      className="article-author-avatar"
                    />
                  ) : (
                    <FiUser size={14} />
                  )}
                  {authorName}
                </span>
              )}
              {article.published_at && (
                <span className="article-meta__item">
                  <FiCalendar size={14} /> {formatDate(article.published_at)}
                </span>
              )}
              <span className="article-meta__item">
                <FiMessageSquare size={14} /> {article.comments_count ?? 0} Comments
              </span>
              <span className="article-meta__item views">
                <HiFire size={15} /> {article.views ?? 0} Views
              </span>
            </div>
          </header>

          {/* ── Featured image ───────────────────────────────────── */}
          {article.image_url && (
            <figure className="article-figure">
              <Image
                src={article.image_url}
                alt={article.title}
                width={900}
                height={500}
                priority
                className="article-img"
              />
            </figure>
          )}

          {/* ── Article content ──────────────────────────────────── */}
          <div
            className="article-content"
            dangerouslySetInnerHTML={{ __html: article.content ?? "<p>Content coming soon.</p>" }}
          />

          {/* ── Comments ─────────────────────────────────────────── */}
          <section className="comments-section" aria-labelledby="comments-heading">
            <h2 className="comments-section__title" id="comments-heading">
              <FiMessageSquare size={18} />
              Comments ({comments.length})
            </h2>
            {commentsRes.error ? (
              <ErrorMessage title="Couldn't load comments" message={commentsRes.error.message} />
            ) : (
              <CommentList comments={comments} />
            )}
          </section>

          {/* ── Comment form ─────────────────────────────────────── */}
          <section className="comment-form-section" aria-labelledby="comment-form-heading">
            <h2 className="comments-section__title" id="comment-form-heading">Post a Comment</h2>
            <CommentForm newsId={article.id} />
          </section>

          {/* ── Related articles ─────────────────────────────────── */}
          {related.length > 0 && (
            <section className="related-section" aria-labelledby="related-heading">
              <h2 className="section-title" id="related-heading">
                <span className="section-title__accent" />
                Related Articles
              </h2>
              <div className="news-grid news-grid--3">
                {related.map((a) => (
                  <NewsCard key={a.id} article={a} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer school={school} categories={categories} />
    </>
  );
}
