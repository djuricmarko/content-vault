import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/drizzle/drizzle";
import { categories, entries } from "@/lib/drizzle/schema";
import { isValidId } from "@/lib/validation";

export type EntrySort = "updated" | "created" | "title";

export const ENTRY_SORTS: EntrySort[] = ["updated", "created", "title"];

export interface EntrySummary {
  id: string;
  title: string;
  excerpt: string;
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EntryDetail extends EntrySummary {
  content: string;
}

const summaryColumns = {
  id: entries.id,
  title: entries.title,
  excerpt: entries.excerpt,
  categoryId: entries.categoryId,
  categoryName: categories.name,
  categoryIcon: categories.icon,
  createdAt: entries.createdAt,
  updatedAt: entries.updatedAt,
};

const orderBy = {
  updated: [desc(entries.updatedAt)],
  created: [desc(entries.createdAt)],
  title: [asc(sql`lower(${entries.title})`), desc(entries.updatedAt)],
} satisfies Record<EntrySort, unknown[]>;

export function parseEntrySort(value: unknown): EntrySort {
  return ENTRY_SORTS.includes(value as EntrySort) ? (value as EntrySort) : "updated";
}

export const getEntries = cache(async (categoryId?: string, sort: EntrySort = "updated"): Promise<EntrySummary[]> => {
  const { user } = await getAuthenticatedUser();
  if (!user) return [];
  if (categoryId && !isValidId(categoryId)) return [];

  return db
    .select(summaryColumns)
    .from(entries)
    .innerJoin(categories, eq(entries.categoryId, categories.id))
    .where(and(eq(entries.userId, user.id), categoryId ? eq(entries.categoryId, categoryId) : undefined))
    .orderBy(...orderBy[sort]);
});

export const getRecentEntries = cache(async (limit = 6): Promise<EntrySummary[]> => {
  const { user } = await getAuthenticatedUser();
  if (!user) return [];

  return db
    .select(summaryColumns)
    .from(entries)
    .innerJoin(categories, eq(entries.categoryId, categories.id))
    .where(eq(entries.userId, user.id))
    .orderBy(desc(entries.updatedAt))
    .limit(limit);
});

export const getEntry = cache(async (id: string): Promise<EntryDetail | undefined> => {
  const { user } = await getAuthenticatedUser();
  if (!user || !isValidId(id)) return undefined;

  const [entry] = await db
    .select({ ...summaryColumns, content: entries.content })
    .from(entries)
    .innerJoin(categories, eq(entries.categoryId, categories.id))
    .where(and(eq(entries.id, id), eq(entries.userId, user.id)))
    .limit(1);

  return entry ? { ...entry, content: entry.content ?? "" } : undefined;
});

/** Prefix-matching full-text search over title (weighted higher) and body. */
export async function searchEntries(query: string, limit = 20): Promise<EntrySummary[]> {
  const { user } = await getAuthenticatedUser();
  if (!user) return [];

  const terms = query
    .split(/\s+/)
    .map((term) => term.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean)
    .slice(0, 8);

  if (terms.length === 0) return [];

  const tsQuery = sql`to_tsquery('simple', ${terms.map((term) => `${term}:*`).join(" & ")})`;

  return db
    .select(summaryColumns)
    .from(entries)
    .innerJoin(categories, eq(entries.categoryId, categories.id))
    .where(and(eq(entries.userId, user.id), sql`${entries.search} @@ ${tsQuery}`))
    .orderBy(desc(sql`ts_rank(${entries.search}, ${tsQuery})`), desc(entries.updatedAt))
    .limit(limit);
}
