import "server-only";
import { cache } from "react";
import { and, asc, count, eq, sql } from "drizzle-orm";
import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/drizzle/drizzle";
import { categories, entries } from "@/lib/drizzle/schema";
import { isValidId } from "@/lib/validation";

export interface CategorySummary {
  id: string;
  name: string;
  icon: string;
  entryCount: number;
}

export const getCategories = cache(async (): Promise<CategorySummary[]> => {
  const { user } = await getAuthenticatedUser();
  if (!user) return [];

  return db
    .select({
      id: categories.id,
      name: categories.name,
      icon: categories.icon,
      entryCount: count(entries.id),
    })
    .from(categories)
    .leftJoin(entries, eq(entries.categoryId, categories.id))
    .where(eq(categories.userId, user.id))
    .groupBy(categories.id)
    .orderBy(asc(sql`lower(${categories.name})`));
});

export const getCategory = cache(async (id: string): Promise<CategorySummary | undefined> => {
  if (!isValidId(id)) return undefined;
  const list = await getCategories();
  return list.find((category) => category.id === id);
});

/** Ownership check used by mutations before attaching an entry to a category. */
export async function userOwnsCategory(userId: string, categoryId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(and(eq(categories.id, categoryId), eq(categories.userId, userId)))
    .limit(1);
  return Boolean(row);
}
