import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntryDocument } from "@/components/entry-document";
import { getCategories } from "@/lib/data/categories";
import { getEntry } from "@/lib/data/entries";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = await getEntry((await params).id);
  return { title: entry?.title ?? "Entry" };
}

export default async function EntryPage({ params }: Props) {
  const { id } = await params;
  const [entry, categories] = await Promise.all([getEntry(id), getCategories()]);

  if (!entry) notFound();

  return (
    <EntryDocument
      key={entry.id}
      entry={entry}
      categories={categories.map(({ id: categoryId, name, icon }) => ({ id: categoryId, name, icon }))}
      defaultCategoryId={entry.categoryId}
    />
  );
}
