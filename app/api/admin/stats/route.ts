import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";

export async function GET(request: Request) {
  const { ctx, errorResponse } = await verifyAdminRequest(request, "editor");
  if (errorResponse) return errorResponse;
  const { admin } = ctx!;

  const [newsRes, commentsRes, viewsRes, recentRes, pendingCommentsRes, topRes, catRes] =
    await Promise.all([
      admin.from("news").select("is_published, is_featured"),
      admin.from("comments").select("id").eq("is_approved", false),
      admin.from("news").select("views"),
      admin
        .from("news")
        .select("id, title, slug, is_published, is_featured, published_at, views, comments_count, news_categories(name, slug)")
        .order("created_at", { ascending: false })
        .limit(8),
      admin
        .from("comments")
        .select("id, name, comment, created_at, news(title, slug)")
        .eq("is_approved", false)
        .order("created_at", { ascending: false })
        .limit(4),
      admin
        .from("news")
        .select("id, title, slug, views, news_categories(name)")
        .eq("is_published", true)
        .order("views", { ascending: false })
        .limit(5),
      admin.from("news").select("news_categories(name), id").eq("is_published", true),
    ]);

  const articles = (newsRes.data ?? []) as any[];
  const allViews = (viewsRes.data ?? []) as any[];
  const totalViews = allViews.reduce((s: number, a: any) => s + (a.views ?? 0), 0);

  // Category breakdown
  const raw = (catRes.data ?? []) as any[];
  const catMap: Record<string, number> = {};
  for (const r of raw) {
    const name = r.news_categories?.name ?? "Uncategorized";
    catMap[name] = (catMap[name] ?? 0) + 1;
  }
  const categoryBreakdown = Object.entries(catMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return NextResponse.json({
    stats: {
      total: articles.length,
      published: articles.filter((a) => a.is_published).length,
      drafts: articles.filter((a) => !a.is_published).length,
      featured: articles.filter((a) => a.is_featured).length,
      pendingComments: (commentsRes.data ?? []).length,
      totalViews,
    },
    recentArticles: recentRes.data ?? [],
    pendingComments: pendingCommentsRes.data ?? [],
    topArticles: topRes.data ?? [],
    categoryBreakdown,
  });
}
