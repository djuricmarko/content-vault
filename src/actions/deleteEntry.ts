"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getAuthenticatedUser } from "@/lib/auth";
import { extractOwnImagePaths } from "@/lib/content";
import { db } from "@/lib/drizzle/drizzle";
import { entries } from "@/lib/drizzle/schema";
import { removeImages } from "@/lib/storage";
import { isValidId } from "@/lib/validation";

interface DeleteResult {
  success: boolean;
  error?: string;
}

export async function deleteEntry(entryId: string): Promise<DeleteResult> {
  const { user, error: authError } = await getAuthenticatedUser();
  if (authError || !user) return { success: false, error: "Unauthorized" };
  if (!isValidId(entryId)) return { success: false, error: "Entry not found." };

  try {
    const [deleted] = await db
      .delete(entries)
      .where(and(eq(entries.id, entryId), eq(entries.userId, user.id)))
      .returning({ content: entries.content });

    if (!deleted) return { success: false, error: "Entry not found." };

    await removeImages(extractOwnImagePaths(deleted.content ?? "", user.id));
    revalidatePath("/dashboard", "layout");
    return { success: true };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: "Failed to delete entry. Please try again." };
  }
}
