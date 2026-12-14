import type { Metadata } from 'next';
import { EntriesGrid } from "@/components/entries-grid";
import { getAllEntries } from "@/actions/getAllEntries";

export const metadata: Metadata = {
  title: 'Dashboard',
};

export default async function Home() {
  const allEntries = await getAllEntries();

  return <EntriesGrid items={allEntries} />;
}
