import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/drizzle/drizzle";
import { profiles, type Profile } from "@/lib/drizzle/schema";

export interface Viewer {
  id: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  hasProfile: boolean;
}

/** Internal lookup by id: callers must already have authenticated `userId`. */
export async function getProfileByUserId(userId: string): Promise<Profile | null> {
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  return profile ?? null;
}

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const { user } = await getAuthenticatedUser();
  if (!user) return null;

  const profile = await getProfileByUserId(user.id);
  const metadata = user.user_metadata ?? {};
  const email = user.email ?? "";
  const name = profile
    ? `${profile.name} ${profile.surname}`
    : (metadata.full_name as string | undefined) ?? email.split("@")[0];

  return {
    id: user.id,
    email,
    name,
    firstName: profile?.name ?? "",
    lastName: profile?.surname ?? "",
    avatarUrl: (metadata.avatar_url as string | undefined) ?? null,
    hasProfile: Boolean(profile),
  };
});
