import "server-only";
import { createClient } from "@/lib/supabase/server";

export const IMAGE_BUCKET = "entry-images";

/** Best-effort cleanup: a failed removal must never fail the user's delete. */
export async function removeImages(paths: string[]): Promise<void> {
  if (paths.length === 0) return;

  try {
    const supabase = await createClient();
    const { error } = await supabase.storage.from(IMAGE_BUCKET).remove(paths);
    if (error) console.error("Storage Error:", error);
  } catch (error) {
    console.error("Storage Error:", error);
  }
}
