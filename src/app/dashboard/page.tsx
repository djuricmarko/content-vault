import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Inbox, Plus } from "lucide-react";
import { ButtonLink } from "@/components/button";
import { CreateCategoryButton } from "@/components/category-actions";
import { EmptyState } from "@/components/empty-state";
import { EntriesToolbar, EntryList } from "@/components/entry-list";
import { PageBody, PageHeader } from "@/components/page-header";
import { getCategories } from "@/lib/data/categories";
import { getEntries, parseEntrySort } from "@/lib/data/entries";
import { ENTRIES_VIEW_COOKIE, parseEntriesView } from "@/lib/preferences";
import { formatEntryCount } from "@/lib/text";

export const metadata: Metadata = {
  title: "All entries",
};

interface Props {
  searchParams: Promise<{ sort?: string }>;
}

export default async function AllEntriesPage({ searchParams }: Props) {
  const sort = parseEntrySort((await searchParams).sort);
  const [entries, categories, cookieStore] = await Promise.all([getEntries(undefined, sort), getCategories(), cookies()]);
  const view = parseEntriesView(cookieStore.get(ENTRIES_VIEW_COOKIE)?.value);

  return (
    <>
      <PageHeader
        actions={
          categories.length > 0 && (
            <ButtonLink href="/dashboard/new" size="sm">
              <Plus size={14} aria-hidden="true" />
              New entry
            </ButtonLink>
          )
        }
      />
      <PageBody
        title="All entries"
        meta={entries.length > 0 ? formatEntryCount(entries.length) : undefined}
        actions={entries.length > 0 && <EntriesToolbar sort={sort} view={view} />}
      >
        {categories.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="Start with a category"
            description="Every entry is filed in one. Create your first, like “Ideas” or “Recipes”, and start writing."
            action={<CreateCategoryButton />}
          />
        ) : entries.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="No entries yet"
            description="Capture a note, a draft or a checklist. Rich text, images and to-dos are all supported."
            action={
              <ButtonLink href="/dashboard/new">
                <Plus size={16} aria-hidden="true" />
                Write your first entry
              </ButtonLink>
            }
          />
        ) : (
          <EntryList entries={entries} view={view} />
        )}
      </PageBody>
    </>
  );
}
