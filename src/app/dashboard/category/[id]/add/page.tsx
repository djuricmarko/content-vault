import type { Metadata } from "next";
import { NewEntryForm } from "@/components/new-entry-form";
import { getUserCategories } from "@/actions/getUserCategories";

export const metadata: Metadata = {
  title: 'New Entry',
};

export default async function AddNewEntry({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const categories = await getUserCategories();

  return <NewEntryForm initialCategories={categories} selectedCategory={id} />;
}
