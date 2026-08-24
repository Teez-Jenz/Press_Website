import { createAdminClient } from "@/lib/supabase-server";
import { NextResponse } from "next/server";

export interface AdminRequestContext {
  admin: ReturnType<typeof createAdminClient>;
  userId: string;
  role: string;
}

/**
 * Verifies the Authorization: Bearer <token> header on an admin API request.
 * Returns the admin supabase client + verified user, or a 401/403 NextResponse.
 */
export async function verifyAdminRequest(
  request: Request,
  requireRole: "admin" | "editor" | "author" | null = null
): Promise<{ ctx: AdminRequestContext | null; errorResponse: NextResponse | null }> {
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.replace("Bearer ", "");

  if (!token) {
    return {
      ctx: null,
      errorResponse: NextResponse.json({ error: "Missing auth token" }, { status: 401 }),
    };
  }

  const admin = createAdminClient();
  const { data: { user }, error } = await admin.auth.getUser(token);

  if (error || !user) {
    return {
      ctx: null,
      errorResponse: NextResponse.json({ error: "Invalid token" }, { status: 401 }),
    };
  }

  const { data: profile } = await admin
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .single();

  if (!profile?.is_active) {
    return {
      ctx: null,
      errorResponse: NextResponse.json({ error: "Account inactive" }, { status: 403 }),
    };
  }

  // Role hierarchy: admin > editor > author
  if (requireRole) {
    const hierarchy: Record<string, number> = { admin: 3, editor: 2, author: 1 };
    if ((hierarchy[profile.role] ?? 0) < (hierarchy[requireRole] ?? 0)) {
      return {
        ctx: null,
        errorResponse: NextResponse.json({ error: "Insufficient permissions" }, { status: 403 }),
      };
    }
  }

  return { ctx: { admin, userId: user.id, role: profile.role }, errorResponse: null };
}
