import type { Metadata } from "next";
import { getCategoryName } from "@/actions/getCategoryName";
import { EntriesGrid } from "@/components/entries-grid";
import { getEntriesByCategory } from "@/actions/getEntriesByCategory";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const category = await getCategoryName(id);

  return {
    title: category?.name ?? 'Category',
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const items = await getEntriesByCategory(id);

  return <EntriesGrid items={items} />;
}
