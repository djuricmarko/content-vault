"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getAuthenticatedUser } from "@/lib/auth";
import { extractOwnImagePaths } from "@/lib/content";
import { db } from "@/lib/drizzle/drizzle";
import { categories, entries } from "@/lib/drizzle/schema";
import { removeImages } from "@/lib/storage";
import { isValidId } from "@/lib/validation";

interface DeleteResult {
  success: boolean;
  error?: string;
  /** Entries removed along with the category, so open views of them can navigate away. */
  deletedEntryIds?: string[];
}

export async function deleteCategory(categoryId: string): Promise<DeleteResult> {
  const { user, error: authError } = await getAuthenticatedUser();
  if (authError || !user) return { success: false, error: "Unauthorized" };
  if (!isValidId(categoryId)) return { success: false, error: "Category not found." };

  try {
    const removed = await db.transaction(async (tx) => {
      const contents = await tx
        .select({ id: entries.id, content: entries.content })
        .from(entries)
        .where(and(eq(entries.categoryId, categoryId), eq(entries.userId, user.id)));

      // Entries go with it via ON DELETE CASCADE.
      const deleted = await tx
        .delete(categories)
        .where(and(eq(categories.id, categoryId), eq(categories.userId, user.id)))
        .returning({ id: categories.id });

      if (deleted.length === 0) return null;
      return contents;
    });

    if (removed === null) return { success: false, error: "Category not found." };

    await removeImages(removed.flatMap(({ content }) => extractOwnImagePaths(content ?? "", user.id)));
    revalidatePath("/dashboard", "layout");
    return { success: true, deletedEntryIds: removed.map(({ id }) => id) };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: "Failed to delete category. Please try again." };
  }
}
