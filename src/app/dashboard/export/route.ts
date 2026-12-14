import { asc, eq } from "drizzle-orm";
import { strToU8, zipSync, type Zippable } from "fflate";
import TurndownService from "turndown";
import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/drizzle/drizzle";
import { categories, entries } from "@/lib/drizzle/schema";

const slugify = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "untitled";

const yamlString = (value: string) => JSON.stringify(value);

export async function GET() {
  const { user } = await getAuthenticatedUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const rows = await db
    .select({
      id: entries.id,
      title: entries.title,
      content: entries.content,
      createdAt: entries.createdAt,
      updatedAt: entries.updatedAt,
      category: categories.name,
    })
    .from(entries)
    .innerJoin(categories, eq(entries.categoryId, categories.id))
    .where(eq(entries.userId, user.id))
    .orderBy(asc(categories.name), asc(entries.createdAt));

  const turndown = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" });
  const files: Zippable = {};
  const usedPaths = new Set<string>();

  for (const row of rows) {
    const folder = slugify(row.category);
    let path = `${folder}/${slugify(row.title)}.md`;
    for (let suffix = 2; usedPaths.has(path); suffix++) {
      path = `${folder}/${slugify(row.title)}-${suffix}.md`;
    }
    usedPaths.add(path);

    const frontMatter = [
      "---",
      `title: ${yamlString(row.title)}`,
      `category: ${yamlString(row.category)}`,
      `created: ${row.createdAt.toISOString()}`,
      `updated: ${row.updatedAt.toISOString()}`,
      "---",
    ].join("\n");

    files[path] = strToU8(`${frontMatter}\n\n# ${row.title}\n\n${turndown.turndown(row.content ?? "")}\n`);
  }

  files["entries.json"] = strToU8(JSON.stringify({ exportedAt: new Date().toISOString(), entries: rows }, null, 2));

  const date = new Date().toISOString().slice(0, 10);
  return new Response(zipSync(files, { level: 6 }), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="content-vault-export-${date}.zip"`,
      "Cache-Control": "private, no-store",
    },
  });
}
