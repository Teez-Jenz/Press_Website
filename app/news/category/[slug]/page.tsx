import { notFound } from "next/navigation";
import { supabase } from "../../../../lib/supabase";
import type { School, NewsCategory, News } from "../../../../types/database";
import Navbar from "../../../components/Navbar";
import { Footer } from "../../../components/Footer";
import { NewsCard } from "../../../components/NewsCard";
import { ErrorMessage } from "../../../components/ErrorMessage";

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { data } = await supabase
    .from("news_categories")
    .select("name")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();
  const d = data as { name: string } | null;
  return {
    title: d ? `${d.name} — The Press` : "Category",
    description: `Browse all ${d?.name ?? ""} articles`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;

  const [schoolRes, catRes, categoryRes] = await Promise.all([
    supabase.from("school").select("*").single(),
    supabase
      .from("news_categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("news_categories")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .single(),
  ]);

  if (!categoryRes.data || categoryRes.error) notFound();

  const currentCategory = categoryRes.data as NewsCategory;
  const school = (schoolRes.data ?? null) as School | null;
  const categories = (catRes.data ?? []) as NewsCategory[];

  const { data: rawArticles, error } = await supabase
    .from("news")
    .select(`*, news_categories(id, name, slug), profiles(id, full_name, display_name, avatar_url)`)
    .eq("category_id", currentCategory.id)
    .eq("is_published", true)
    .order("published_at", { ascending: false });

  const articles = (rawArticles ?? []) as News[];

  return (
    <>
      <Navbar />
      <main className="site-main">
        <div className="container">
          <h1 className="page-title">{currentCategory.name}</h1>

          {error ? (
            <ErrorMessage title="Couldn't load articles" message={error.message} />
          ) : articles.length === 0 ? (
            <p className="no-content">No articles in this category yet.</p>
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
