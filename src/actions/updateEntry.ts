"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth";
import { hasMeaningfulContent, sanitizeContent, toExcerpt } from "@/lib/content";
import { userOwnsCategory } from "@/lib/data/categories";
import { db } from "@/lib/drizzle/drizzle";
import { entries } from "@/lib/drizzle/schema";
import { TITLE_MAX_LENGTH, idSchema } from "@/lib/validation";

interface UpdateEntryInput {
  id: string;
  title: string;
  categoryId: string;
  content: string;
}

interface UpdateEntryResult {
  success: boolean;
  error?: string;
  updatedAt?: Date;
}

const updateEntrySchema = z.object({
  id: idSchema,
  title: z
    .string()
    .trim()
    .min(1, { error: "Add a title" })
    .max(TITLE_MAX_LENGTH, { error: `Titles can be up to ${TITLE_MAX_LENGTH} characters` }),
  categoryId: idSchema,
  content: z.string().refine(hasMeaningfulContent, { error: "An entry can't be empty" }),
});

export async function updateEntry(input: UpdateEntryInput): Promise<UpdateEntryResult> {
  const { user, error: authError } = await getAuthenticatedUser();
  if (authError || !user) return { success: false, error: "Unauthorized" };

  const validated = updateEntrySchema.safeParse(input);
  if (!validated.success) {
    return { success: false, error: validated.error.issues.map((issue) => issue.message).join(", ") };
  }

  const { id, title, categoryId } = validated.data;

  if (!(await userOwnsCategory(user.id, categoryId))) {
    return { success: false, error: "Choose one of your categories." };
  }

  const content = sanitizeContent(validated.data.content);

  try {
    const [updated] = await db
      .update(entries)
      .set({ title, categoryId, content, excerpt: toExcerpt(content) })
      .where(and(eq(entries.id, id), eq(entries.userId, user.id)))
      .returning({ updatedAt: entries.updatedAt });

    if (!updated) return { success: false, error: "Entry not found." };

    revalidatePath("/dashboard", "layout");
    return { success: true, updatedAt: updated.updatedAt };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: "Failed to save entry. Please try again." };
  }
}
