import type { Metadata } from "next";
import { FolderPlus } from "lucide-react";
import { CreateCategoryButton } from "@/components/category-actions";
import { EmptyState } from "@/components/empty-state";
import { EntryDocument } from "@/components/entry-document";
import { PageBody, PageHeader } from "@/components/page-header";
import { getCategories } from "@/lib/data/categories";

export const metadata: Metadata = {
  title: "New entry",
};

interface Props {
  searchParams: Promise<{ category?: string }>;
}

export default async function NewEntryPage({ searchParams }: Props) {
  const { category: requestedCategoryId } = await searchParams;
  const categories = await getCategories();

  if (categories.length === 0) {
    return (
      <>
        <PageHeader breadcrumbs={[{ label: "New entry" }]} />
        <PageBody>
          <EmptyState
            icon={FolderPlus}
            title="Create a category first"
            description="Every entry belongs to a category. Make one, then come back to start writing."
            action={<CreateCategoryButton />}
          />
        </PageBody>
      </>
    );
  }

  // Ignore a category id from the URL that isn't one of the user's own.
  const defaultCategoryId =
    categories.find((category) => category.id === requestedCategoryId)?.id ?? categories[0].id;

  return (
    <EntryDocument
      key={defaultCategoryId}
      categories={categories.map(({ id, name, icon }) => ({ id, name, icon }))}
      defaultCategoryId={defaultCategoryId}
    />
  );
}
