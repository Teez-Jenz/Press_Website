import { supabase } from "../../lib/supabase";
import type { School, NewsCategory, News } from "../../types/database";
import Navbar from "../components/Navbar";
import { Footer } from "../components/Footer";
import { NewsCard } from "../components/NewsCard";
import { ErrorMessage } from "../components/ErrorMessage";

export const revalidate = 60;

export default async function AllNewsPage() {
  const [schoolRes, catRes, newsRes] = await Promise.all([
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
      .order("published_at", { ascending: false })
      .limit(30),
  ]);

  const school = (schoolRes.data ?? null) as School | null;
  const categories = (catRes.data ?? []) as NewsCategory[];
  const articles = (newsRes.data ?? []) as News[];

  return (
    <>
      <Navbar />
      <main className="site-main">
        <div className="container">
          <h1 className="page-title">All News</h1>

          {newsRes.error ? (
            <ErrorMessage title="Couldn't load articles" message={newsRes.error.message} />
          ) : articles.length === 0 ? (
            <p className="no-content">No articles published yet.</p>
          ) : (
            <div className="news-grid">
              {articles.map((a) => (
                <NewsCard key={a.id} article={a} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer school={school} categories={categories} />
    </>
  );
}
