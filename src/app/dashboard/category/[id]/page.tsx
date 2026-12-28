import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { FilePlus2, Plus } from "lucide-react";
import { ButtonLink } from "@/components/button";
import { CategoryMenu } from "@/components/category-actions";
import { EmptyState } from "@/components/empty-state";
import { EntriesToolbar, EntryList } from "@/components/entry-list";
import { PageBody, PageHeader } from "@/components/page-header";
import { getCategory } from "@/lib/data/categories";
import { getEntries, parseEntrySort } from "@/lib/data/entries";
import { ENTRIES_VIEW_COOKIE, parseEntriesView } from "@/lib/preferences";
import { formatEntryCount } from "@/lib/text";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sort?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory((await params).id);
  return { title: category?.name ?? "Category" };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sort = parseEntrySort((await searchParams).sort);
  const category = await getCategory(id);

  if (!category) notFound();

  const [entries, cookieStore] = await Promise.all([getEntries(id, sort), cookies()]);
  const view = parseEntriesView(cookieStore.get(ENTRIES_VIEW_COOKIE)?.value);
  const newEntryHref = `/dashboard/new?category=${id}`;
  const shellCategory = { id: category.id, name: category.name, icon: category.icon };

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "All entries", href: "/dashboard" }, { label: category.name, icon: category.icon }]}
        actions={
          <>
            <CategoryMenu category={shellCategory} />
            <ButtonLink href={newEntryHref} size="sm">
              <Plus size={14} aria-hidden="true" />
              New entry
            </ButtonLink>
          </>
        }
      />
      <PageBody
        title={category.name}
        meta={entries.length > 0 ? formatEntryCount(entries.length) : undefined}
        actions={entries.length > 0 && <EntriesToolbar sort={sort} view={view} />}
      >
        {entries.length === 0 ? (
          <EmptyState
            icon={FilePlus2}
            title={`Nothing in ${category.name} yet`}
            description="Entries you add to this category will show up here."
            action={
              <ButtonLink href={newEntryHref}>
                <Plus size={16} aria-hidden="true" />
                New entry
              </ButtonLink>
            }
          />
        ) : (
          <EntryList entries={entries} view={view} showCategory={false} />
        )}
      </PageBody>
    </>
  );
}
