import { supabase } from "@/lib/supabase";

/**
 * Makes an authenticated fetch to an /api/admin/* route.
 * Automatically attaches the user's JWT as a Bearer token.
 */
export async function adminFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token ?? "";

  return fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  });
}
