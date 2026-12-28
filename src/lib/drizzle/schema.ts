import { relations, sql } from "drizzle-orm";
import { customType, index, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

const tsvector = customType<{ data: string }>({
  dataType: () => "tsvector",
});

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// RLS is on with no policies: the server connects as the table owner, and Supabase's public Data API is shut out.
const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    name: text("name").notNull(),
    icon: text("icon").notNull().default("folder"),
    ...timestamps,
  },
  (table) => [
    index("categories_user_id_idx").on(table.userId),
    // Case-insensitive so "Work" and "work" can't coexist for one user.
    uniqueIndex("categories_user_id_name_unique").on(table.userId, sql`lower(${table.name})`),
  ],
).enableRLS();

const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().unique(),
  name: text("name").notNull(),
  surname: text("surname").notNull(),
  ...timestamps,
}).enableRLS();

const entries = pgTable(
  "entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    content: text("content"),
    // Plain-text preview computed on write, so lists never ship full HTML.
    excerpt: text("excerpt").notNull().default(""),
    search: tsvector("search").generatedAlwaysAs(
      sql`setweight(to_tsvector('simple', coalesce(title, '')), 'A') || setweight(to_tsvector('simple', regexp_replace(coalesce(content, ''), '<[^>]+>', ' ', 'g')), 'B')`,
    ),
    ...timestamps,
  },
  (table) => [
    index("entries_user_id_updated_at_idx").on(table.userId, table.updatedAt.desc()),
    index("entries_category_id_idx").on(table.categoryId),
    index("entries_search_idx").using("gin", table.search),
  ],
).enableRLS();

const categoriesRelations = relations(categories, ({ many }) => ({
  entries: many(entries),
}));

const entriesRelations = relations(entries, ({ one }) => ({
  category: one(categories, {
    fields: [entries.categoryId],
    references: [categories.id],
  }),
}));

type Category = typeof categories.$inferSelect;
type NewCategory = typeof categories.$inferInsert;

type Profile = typeof profiles.$inferSelect;
type NewProfile = typeof profiles.$inferInsert;

type Entry = typeof entries.$inferSelect;
type NewEntry = typeof entries.$inferInsert;

export { categories, profiles, entries, categoriesRelations, entriesRelations };
export type { Category, NewCategory, Profile, NewProfile, Entry, NewEntry };
