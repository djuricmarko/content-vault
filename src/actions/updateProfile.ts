"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/drizzle/drizzle";
import { profiles } from "@/lib/drizzle/schema";
import { PROFILE_NAME_MAX_LENGTH } from "@/lib/validation";

interface ProfileFormState {
  success: boolean;
  error?: string;
}

const profileSchema = z.object({
  name: z.string().trim().min(1, { error: "First name is required" }).max(PROFILE_NAME_MAX_LENGTH),
  surname: z.string().trim().min(1, { error: "Last name is required" }).max(PROFILE_NAME_MAX_LENGTH),
});

export async function updateProfile(
  prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const { user, error: authError } = await getAuthenticatedUser();
  if (authError || !user) return { success: false, error: "Unauthorized" };

  const validated = profileSchema.safeParse({
    name: formData.get("name"),
    surname: formData.get("surname"),
  });

  if (!validated.success) {
    return { success: false, error: validated.error.issues.map((issue) => issue.message).join(", ") };
  }

  try {
    await db
      .insert(profiles)
      .values({ userId: user.id, ...validated.data })
      .onConflictDoUpdate({ target: profiles.userId, set: validated.data });

    revalidatePath("/dashboard", "layout");
    return { success: true };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: "Failed to save profile. Please try again." };
  }
}
