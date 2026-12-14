"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth";
import { hasMeaningfulContent, sanitizeContent, toExcerpt } from "@/lib/content";
import { userOwnsCategory } from "@/lib/data/categories";
import { db } from "@/lib/drizzle/drizzle";
import { entries } from "@/lib/drizzle/schema";
import { TITLE_MAX_LENGTH, idSchema } from "@/lib/validation";

interface CreateEntryInput {
  title: string;
  categoryId: string;
  content: string;
}

interface CreateEntryResult {
  success: boolean;
  error?: string;
  id?: string;
}

const entrySchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: "Add a title" })
    .max(TITLE_MAX_LENGTH, { error: `Titles can be up to ${TITLE_MAX_LENGTH} characters` }),
  categoryId: idSchema,
  content: z.string().refine(hasMeaningfulContent, { error: "Write something before saving" }),
});

export async function createEntry(input: CreateEntryInput): Promise<CreateEntryResult> {
  const { user, error: authError } = await getAuthenticatedUser();
  if (authError || !user) return { success: false, error: "Unauthorized" };

  const validated = entrySchema.safeParse(input);
  if (!validated.success) {
    return { success: false, error: validated.error.issues.map((issue) => issue.message).join(", ") };
  }

  const { title, categoryId } = validated.data;

  if (!(await userOwnsCategory(user.id, categoryId))) {
    return { success: false, error: "Choose one of your categories." };
  }

  const content = sanitizeContent(validated.data.content);

  try {
    const [created] = await db
      .insert(entries)
      .values({ userId: user.id, categoryId, title, content, excerpt: toExcerpt(content) })
      .returning({ id: entries.id });

    revalidatePath("/dashboard", "layout");
    return { success: true, id: created.id };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: "Failed to create entry. Please try again." };
  }
}
