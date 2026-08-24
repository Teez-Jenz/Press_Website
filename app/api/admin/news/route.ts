import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";

export async function GET(request: Request) {
  console.log("📍 API called: /api/admin/news");

  const { ctx, errorResponse } = await verifyAdminRequest(request, "editor");
  console.log("✅ Auth verification:", ctx?.role, "| Error:", errorResponse?.status);

  if (errorResponse) return errorResponse;
  const { admin } = ctx!;

  const { searchParams } = new URL(request.url);
  const filter = searchParams.get("filter") ?? "all";
  const search = searchParams.get("search") ?? "";

  console.log("🔍 Query filters:", { filter, search });

  let query = admin
    .from("news")
    .select("id, title, slug, is_published, is_featured, published_at, views, comments_count, author_id, news_categories(name, slug), profiles(full_name, display_name)")
    .order("created_at", { ascending: false });

  if (filter === "published") query = query.eq("is_published", true);
  if (filter === "draft") query = query.eq("is_published", false);

  const { data, error } = await query;

  console.log("📊 Query result:", {
    recordCount: data?.length,
    error: error?.message
  });

  if (error) {
    console.error("❌ Database error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let results = (data ?? []) as any[];
  if (search.trim()) {
    const s = search.toLowerCase();
    results = results.filter((a) => a.title?.toLowerCase().includes(s));
    console.log("🔎 After search filter:", results.length);
  }

  console.log("✅ Returning", results.length, "articles");
  return NextResponse.json(results);
}

export async function DELETE(request: Request) {
  console.log("📍 API called: DELETE /api/admin/news");

  const { ctx, errorResponse } = await verifyAdminRequest(request, "editor");
  console.log("✅ Auth verification:", ctx?.role, "| Error:", errorResponse?.status);

  if (errorResponse) return errorResponse;
  const { admin } = ctx!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing article id" }, { status: 400 });
  }
 
  console.log("🗑️ Deleting article:", id);

  const { error } = await admin
    .from("news")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("❌ Delete error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log("✅ Deleted article:", id);
  return NextResponse.json({ success: true });
}

export async function PATCH(request: Request) {
  console.log("📍 API called: PATCH /api/admin/news");

  const { ctx, errorResponse } = await verifyAdminRequest(request, "editor");
  console.log("✅ Auth verification:", ctx?.role, "| Error:", errorResponse?.status);

  if (errorResponse) return errorResponse;
  const { admin } = ctx!;

  const body = await request.json();
  const { id, ...updates } = body;

  if (!id) {
    return NextResponse.json({ error: "Missing article id" }, { status: 400 });
  }

  console.log("✏️ Updating article:", id, updates);

  const { data, error } = await admin
    .from("news")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("❌ Update error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log("✅ Updated article:", id);
  return NextResponse.json(data);
}