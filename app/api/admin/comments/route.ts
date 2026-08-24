import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";

export async function GET(request: Request) {
  const { ctx, errorResponse } = await verifyAdminRequest(request, "editor");
  if (errorResponse) return errorResponse;
  const { admin } = ctx!;

  const { searchParams } = new URL(request.url);
  const filter = searchParams.get("filter") ?? "pending";
  const search = searchParams.get("search") ?? "";

  let query = admin
    .from("comments")
    .select("*, news(title, slug)")
    .order("created_at", { ascending: false });

  if (filter === "pending") query = query.eq("is_approved", false);
  if (filter === "approved") query = query.eq("is_approved", true);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  let results = (data ?? []) as any[];
  if (search.trim()) {
    const s = search.toLowerCase();
    results = results.filter((c) =>
      c.name?.toLowerCase().includes(s) || c.comment?.toLowerCase().includes(s)
    );
  }

  return NextResponse.json(results);
}

export async function PATCH(request: Request) {
  const { ctx, errorResponse } = await verifyAdminRequest(request, "editor");
  if (errorResponse) return errorResponse;
  const { admin } = ctx!;

  const body = await request.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const { error } = await admin.from("comments").update(updates).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const { ctx, errorResponse } = await verifyAdminRequest(request, "editor");
  if (errorResponse) return errorResponse;
  const { admin } = ctx!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const { error } = await admin.from("comments").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
