import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { getCategories } from "@/lib/data/categories";
import { getRecentEntries, searchEntries, type EntrySummary } from "@/lib/data/entries";

const MAX_QUERY_LENGTH = 100;

const toResult = ({ id, title, excerpt, categoryName, categoryIcon }: EntrySummary) => ({
  id,
  title,
  excerpt,
  categoryName,
  categoryIcon,
});

export async function GET(request: NextRequest) {
  const { user } = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, MAX_QUERY_LENGTH);
  const needle = query.toLowerCase();

  const [entries, categories] = await Promise.all([
    query ? searchEntries(query, 8) : getRecentEntries(6),
    getCategories(),
  ]);

  return NextResponse.json(
    {
      query,
      entries: entries.map(toResult),
      categories: categories
        .filter((category) => !needle || category.name.toLowerCase().includes(needle))
        .slice(0, 6)
        .map(({ id, name, icon }) => ({ id, name, icon })),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
