"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth";
import { CATEGORY_ICON_NAMES } from "@/lib/category-icons";
import { db } from "@/lib/drizzle/drizzle";
import { isUniqueViolation } from "@/lib/drizzle/errors";
import { categories } from "@/lib/drizzle/schema";
import { CATEGORY_NAME_MAX_LENGTH, idSchema } from "@/lib/validation";

interface CategoryFormState {
  success: boolean;
  error?: string;
  categoryId?: string;
}

const updateCategorySchema = z.object({
  id: idSchema,
  name: z
    .string()
    .trim()
    .min(1, { error: "Category name is required" })
    .max(CATEGORY_NAME_MAX_LENGTH, { error: `Use ${CATEGORY_NAME_MAX_LENGTH} characters or fewer` }),
  icon: z.enum(CATEGORY_ICON_NAMES),
});

export async function updateCategory(
  prevState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const { user, error: authError } = await getAuthenticatedUser();
  if (authError || !user) return { success: false, error: "Unauthorized" };

  const validated = updateCategorySchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    icon: formData.get("icon"),
  });

  if (!validated.success) {
    return { success: false, error: validated.error.issues.map((issue) => issue.message).join(", ") };
  }

  const { id, name, icon } = validated.data;

  try {
    const updated = await db
      .update(categories)
      .set({ name, icon })
      .where(and(eq(categories.id, id), eq(categories.userId, user.id)))
      .returning({ id: categories.id });

    if (updated.length === 0) return { success: false, error: "Category not found." };

    revalidatePath("/dashboard", "layout");
    return { success: true, categoryId: id };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { success: false, error: "You already have a category with this name." };
    }
    console.error("Database Error:", error);
    return { success: false, error: "Failed to update category. Please try again." };
  }
}
