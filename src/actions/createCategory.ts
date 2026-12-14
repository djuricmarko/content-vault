"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth";
import { CATEGORY_ICON_NAMES } from "@/lib/category-icons";
import { db } from "@/lib/drizzle/drizzle";
import { isUniqueViolation } from "@/lib/drizzle/errors";
import { categories } from "@/lib/drizzle/schema";
import { CATEGORY_NAME_MAX_LENGTH } from "@/lib/validation";

interface CategoryFormState {
  success: boolean;
  error?: string;
  categoryId?: string;
}

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Category name is required" })
    .max(CATEGORY_NAME_MAX_LENGTH, { error: `Use ${CATEGORY_NAME_MAX_LENGTH} characters or fewer` }),
  icon: z.enum(CATEGORY_ICON_NAMES).default("folder"),
});

export async function createCategory(
  prevState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const { user, error: authError } = await getAuthenticatedUser();
  if (authError || !user) return { success: false, error: "Unauthorized" };

  const validated = categorySchema.safeParse({
    name: formData.get("name"),
    icon: formData.get("icon") || undefined,
  });

  if (!validated.success) {
    return { success: false, error: validated.error.issues.map((issue) => issue.message).join(", ") };
  }

  try {
    const [created] = await db
      .insert(categories)
      .values({ ...validated.data, userId: user.id })
      .returning({ id: categories.id });

    revalidatePath("/dashboard", "layout");
    return { success: true, categoryId: created.id };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { success: false, error: "You already have a category with this name." };
    }
    console.error("Database Error:", error);
    return { success: false, error: "Failed to create category. Please try again." };
  }
}
