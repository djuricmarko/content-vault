import "server-only";
import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

type AuthResult =
  | { user: User; error: null }
  | { user: null; error: string };

/**
 * Verifies the current user with Supabase. Memoized per request, so pages,
 * layouts and data functions can all call it for one network round-trip.
 */
export const getAuthenticatedUser = cache(async (): Promise<AuthResult> => {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return { user: null, error: "Unauthorized" };
  }

  return { user, error: null };
});
