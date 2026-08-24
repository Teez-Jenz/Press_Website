"use client";

import { useEffect } from "react";
import { supabase } from "../../lib/supabase";

interface Props {
  articleId: string;
}

/**
 * Fires record_article_view RPC once per browser session per article.
 * Uses sessionStorage to prevent duplicate counts from:
 *   - React StrictMode double-mount in development
 *   - Users refreshing the page
 */
export function ArticleViewTracker({ articleId }: Props) {
  useEffect(() => {
    const key = `viewed_${articleId}`;
    // Only record view if not already seen in this browser session
    if (typeof sessionStorage !== "undefined" && sessionStorage.getItem(key)) return;

    sessionStorage?.setItem(key, "1");
    supabase.rpc("record_article_view", { article_id: articleId }).then(() => {
      // silently records — no UI needed
    });
  }, [articleId]);

  return null;
}
