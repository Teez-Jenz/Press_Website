import { supabase } from "../lib/supabase";
import type { School, NewsCategory, News } from "../types/database";
import Navbar from "./components/Navbar";
import { Footer } from "./components/Footer";
import { FeaturedNews } from "./components/FeaturedNews";
import { NewsCard } from "./components/NewsCard";
import { ErrorMessage } from "./components/ErrorMessage";

export const revalidate = 60;

export default async function HomePage() {
  const [schoolRes, catRes, featuredRes, latestRes] = await Promise.all([
    supabase.from("school").select("*").single(),
    supabase
      .from("news_categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("news")
      .select("*, news_categories(id, name, slug)")
      .eq("is_published", true)
      .eq("is_featured", true)
      .order("published_at", { ascending: false })
      .limit(4),
    supabase
      .from("news")
      .select("*, news_categories(id, name, slug)")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .limit(10),
  ]);

  const school = (schoolRes.data ?? null) as School | null;
  const categories = (catRes.data ?? []) as NewsCategory[];
  const featured = (featuredRes.data ?? []) as News[];
  const latest = (latestRes.data ?? []) as News[];

  const primaryFeatured = featured[0] ?? null;
  const secondaryFeatured = featured.slice(1);

  return (
    <>
      <Navbar />
      <main className="site-main">

        {/* ── Featured section ─────────────────────────────────── */}
        {primaryFeatured ? (
          <section className="featured-section" aria-label="Featured article">
            <div className="featured-section__inner">
              <FeaturedNews article={primaryFeatured} />
              {secondaryFeatured.length > 0 && (
                <aside className="featured-sidebar">
                  {secondaryFeatured.map((a) => (
                    <NewsCard key={a.id} article={a} variant="horizontal" />
                  ))}
                </aside>
              )}
            </div>
          </section>
        ) : featuredRes.error ? (
          <div className="container py-8">
            <ErrorMessage title="Couldn't load featured articles" message={featuredRes.error.message} />
          </div>
        ) : null}

        {/* ── Latest news ──────────────────────────────────────── */}
        <section className="latest-section" aria-label="Latest news">
          <div className="container">
            <h2 className="section-title">
              <span className="section-title__accent" />
              Latest News
            </h2>
            {latestRes.error ? (
              <ErrorMessage title="Couldn't load articles" message={latestRes.error.message} />
            ) : latest.length === 0 ? (
              <p className="no-content">No articles published yet.</p>
            ) : (
              <div className="news-grid">
                {latest.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer school={school} categories={categories} />
    </>
  );
}
