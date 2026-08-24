import { createClient } from "@supabase/supabase-js";

/**
 * Creates a Supabase client using the SERVICE ROLE key.
 * This BYPASSES Row Level Security — use ONLY in server-side API routes.
 * Never import in client components ("use client").
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not set.\n" +
      "Go to: Supabase Project → Settings → API → service_role key\n" +
      "Then add to .env.local:  SUPABASE_SERVICE_ROLE_KEY=your_key_here"
    );
  }

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
