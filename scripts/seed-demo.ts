/**
 * Seeds a demo account with realistic content for screenshots and local exploration.
 *
 *   npm run db:seed:demo
 *
 * Requires SUPABASE_SERVICE_ROLE_KEY in .env (local use only, never exposed to the app).
 * Idempotent: the demo user's existing categories, entries and profile are replaced.
 */
import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/lib/drizzle/schema";
import { toExcerpt } from "../src/lib/text";

const DEMO_EMAIL = process.env.DEMO_EMAIL ?? "demo@contentvault.local";

const required = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Add it to .env (see .env.example).`);
  return value;
};

const task = (text: string, checked = false) =>
  `<li data-type="taskItem" data-checked="${checked}"><label><input type="checkbox"${checked ? ' checked="checked"' : ""}><span></span></label><div><p>${text}</p></div></li>`;
const tasks = (...items: string[]) => `<ul data-type="taskList">${items.join("")}</ul>`;

const COVER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="800" viewBox="0 0 1600 800">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d5b8"/><stop offset="1" stop-color="#e9a68b"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f6fa8"/><stop offset="1" stop-color="#26385f"/></linearGradient></defs>
<rect width="1600" height="800" fill="url(#sky)"/><circle cx="1120" cy="430" r="120" fill="#fff4e0" opacity="0.9"/>
<path d="M0 470 L260 330 L430 420 L640 260 L900 450 Z" fill="#a8746a" opacity="0.85"/><path d="M500 470 L780 300 L1000 400 L1250 280 L1600 470 Z" fill="#8a5c58" opacity="0.9"/>
<rect y="470" width="1600" height="330" fill="url(#sea)"/><g fill="#fff" opacity="0.35"><rect x="980" y="520" width="280" height="4" rx="2"/><rect x="1040" y="560" width="180" height="4" rx="2"/><rect x="1080" y="600" width="110" height="4" rx="2"/></g></svg>`;

const daysAgo = (days: number, hours = 0) => new Date(Date.now() - (days * 24 + hours) * 60 * 60 * 1000);

const CATEGORIES = [
  { key: "ideas", name: "Ideas", icon: "lightbulb" },
  { key: "work", name: "Work notes", icon: "briefcase" },
  { key: "recipes", name: "Recipes", icon: "utensils" },
  { key: "reading", name: "Reading list", icon: "book" },
  { key: "travel", name: "Travel", icon: "plane" },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]["key"];

interface DemoEntry {
  category: CategoryKey;
  title: string;
  content: (coverUrl: string | null) => string;
  updated: Date;
  created: Date;
}

const ENTRIES: DemoEntry[] = [
  {
    category: "travel",
    title: "Lisbon long weekend",
    created: daysAgo(12),
    updated: daysAgo(0, 1),
    content: (coverUrl) =>
      `${coverUrl ? `<img src="${coverUrl}" alt="Sunset over the Tagus">` : ""}<p>Three slow days, mostly on foot. Base ourselves in <strong>Príncipe Real</strong> so everything is a walk or one tram away.</p><h2>Day by day</h2><ol><li><p><strong>Friday:</strong> land, pastéis de nata at Manteigaria, sunset at Miradouro da Graça</p></li><li><p><strong>Saturday:</strong> LX Factory in the morning, Belém by bike, dinner in Alfama</p></li><li><p><strong>Sunday:</strong> Sintra day trip, back for fado</p></li></ol><h2>Before we go</h2>${tasks(task("Book the Sintra train tickets", true), task("Reserve dinner at Taberna da Rua das Flores", true), task("Download offline maps"), task("Pack the good walking shoes"))}<blockquote><p>“Lisbon is a city best explored without a plan.” Bring a light jacket for the evenings.</p></blockquote>`,
  },
  {
    category: "work",
    title: "Q3 planning — product priorities",
    created: daysAgo(6),
    updated: daysAgo(0, 3),
    content: () =>
      `<p>Goal for the quarter: <strong>make the first five minutes delightful</strong>. Activation is our biggest lever; retention follows.</p><h2>Top priorities</h2><ol><li><p>Rework onboarding: fewer steps, sample content, inline tips</p></li><li><p>Full-text search across everything (⌘K)</p></li><li><p>Faster editor load on mobile</p></li></ol><h2>Open questions</h2><ul><li><p>Do we ship templates now or after search?</p></li><li><p>Who owns the migration for legacy accounts?</p></li></ul><h3>Action items</h3>${tasks(task("Share draft with design by Wednesday", true), task("Estimate search backend with Priya"), task("Schedule the kickoff"))}`,
  },
  {
    category: "recipes",
    title: "Weeknight lemon garlic pasta",
    created: daysAgo(20),
    updated: daysAgo(1, 2),
    content: () =>
      `<p>Twenty minutes, one pot, endlessly adaptable. Serves 2.</p><h2>Ingredients</h2><ul><li><p>200 g spaghetti</p></li><li><p>4 cloves garlic, thinly sliced</p></li><li><p>Zest and juice of 1 lemon</p></li><li><p>40 g parmesan, finely grated</p></li><li><p>Handful of parsley, chili flakes, olive oil</p></li></ul><h2>Method</h2><ol><li><p>Cook pasta in well-salted water; save a mug of pasta water.</p></li><li><p>Gently fry garlic and chili in olive oil until just golden.</p></li><li><p>Toss pasta with garlic oil, lemon, parmesan and a splash of pasta water until glossy.</p></li></ol><blockquote><p>Tip: add the zest off the heat — it stays bright and fragrant.</p></blockquote>`,
  },
  {
    category: "ideas",
    title: "Side project: plant watering tracker",
    created: daysAgo(4),
    updated: daysAgo(1, 6),
    content: () =>
      `<p>A tiny app that tells me which plants need water today, based on species and the last time I watered.</p><h2>MVP</h2>${tasks(task("List plants with photo and species", true), task("One-tap “watered” button"), task("Daily reminder notification"), task("Share a plant with a housemate"))}<h2>Data model sketch</h2><pre><code>plant { id, name, species, intervalDays }\nwatering { plantId, wateredAt }</code></pre><p>Could reuse the reminder logic from the habit tracker prototype.</p>`,
  },
  {
    category: "reading",
    title: "Notes on “The Design of Everyday Things”",
    created: daysAgo(30),
    updated: daysAgo(2),
    content: () =>
      `<p>Re-reading this with a product lens. Key ideas worth keeping close:</p><h2>Concepts</h2><ul><li><p><strong>Affordances</strong> and <strong>signifiers</strong>: what an object allows vs. what tells you so</p></li><li><p><strong>Feedback</strong> must be immediate and informative</p></li><li><p><strong>Mapping</strong>: controls should mirror their effect</p></li><li><p>The gulfs of <em>execution</em> and <em>evaluation</em></p></li></ul><blockquote><p>“Good design is actually a lot harder to notice than poor design, in part because good designs fit our needs so well that the design is invisible.”</p></blockquote><p>Apply to our app: every destructive action should name its consequence.</p>`,
  },
  {
    category: "work",
    title: "1:1 with Sam — growth & goals",
    created: daysAgo(3),
    updated: daysAgo(3),
    content: () =>
      `<h2>Wins</h2><ul><li><p>Shipped the billing migration with zero downtime</p></li><li><p>Ran the first design critique — great turnout</p></li></ul><h2>Growth areas</h2><ul><li><p>More visibility for infra work: short weekly write-ups</p></li><li><p>Practice scoping: break epics into &lt;1 week slices</p></li></ul><h3>Follow-ups</h3>${tasks(task("Pair on the scoping doc next week"), task("Intro Sam to the platform team lead", true))}`,
  },
  {
    category: "ideas",
    title: "Blog post ideas",
    created: daysAgo(15),
    updated: daysAgo(4),
    content: () =>
      `<ol><li><p>What I learned building a rich-text editor in a weekend</p></li><li><p>OKLCH colors: why your dark mode finally looks right</p></li><li><p>Server Actions vs. route handlers — when to use which</p></li><li><p>Designing empty states that actually help</p></li></ol><p>Start with #2 — it's the most self-contained and has nice visuals.</p>`,
  },
  {
    category: "recipes",
    title: "Overnight oats, three ways",
    created: daysAgo(25),
    updated: daysAgo(6),
    content: () =>
      `<p>Base: 50 g oats, 120 ml milk, 2 tbsp yogurt, pinch of salt. Stir, cover, fridge overnight.</p><h3>Variations</h3><ul><li><p><strong>Apple pie:</strong> grated apple, cinnamon, maple, walnuts</p></li><li><p><strong>PB &amp; berry:</strong> peanut butter swirl, raspberries</p></li><li><p><strong>Tropical:</strong> mango, coconut flakes, lime zest</p></li></ul>`,
  },
  {
    category: "reading",
    title: "Books to read this year",
    created: daysAgo(40),
    updated: daysAgo(8),
    content: () =>
      tasks(
        task("Tomorrow, and Tomorrow, and Tomorrow — Gabrielle Zevin", true),
        task("The Pragmatic Programmer — Hunt &amp; Thomas", true),
        task("Project Hail Mary — Andy Weir", true),
        task("Thinking in Systems — Donella Meadows"),
        task("Piranesi — Susanna Clarke"),
        task("Shape Up — Ryan Singer"),
      ),
  },
  {
    category: "travel",
    title: "Packing list — carry-on only",
    created: daysAgo(50),
    updated: daysAgo(10),
    content: () =>
      `<h3>Essentials</h3>${tasks(task("Passport &amp; cards", true), task("Chargers + adapter", true), task("Noise-cancelling headphones"))}<h3>Clothes (5 days)</h3><ul><li><p>3 tops, 2 bottoms, 1 light jacket</p></li><li><p>Comfortable walking shoes</p></li></ul>`,
  },
  {
    category: "work",
    title: "Incident review: search latency spike",
    created: daysAgo(18),
    updated: daysAgo(14),
    content: () =>
      `<p><strong>Summary:</strong> p95 search latency rose from 120 ms to 2.4 s for 38 minutes after a deploy.</p><h2>Root cause</h2><p>A migration dropped the GIN index on the search column; queries fell back to sequential scans.</p><pre><code>CREATE INDEX CONCURRENTLY entries_search_idx\n  ON entries USING gin (search);</code></pre><h2>What we'll change</h2><ul><li><p>Add an index-presence check to the migration CI step</p></li><li><p>Alert on p95 &gt; 500 ms for 5 minutes</p></li></ul>`,
  },
  {
    category: "ideas",
    title: "Weekend projects",
    created: daysAgo(60),
    updated: daysAgo(21),
    content: () =>
      `${tasks(task("Build a walnut bookshelf for the hallway"), task("Repot the monstera", true), task("Set up a home server for photos"))}<p>Bookshelf first — measurements are in the photos album.</p>`,
  },
];

async function main() {
  const supabaseUrl = required("NEXT_PUBLIC_SUPABASE_URL");
  const serviceKey = required("SUPABASE_SERVICE_ROLE_KEY");
  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  // 1. Find or create the demo auth user.
  const { data: list, error: listError } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (listError) throw listError;

  let user = list.users.find((candidate) => candidate.email === DEMO_EMAIL);
  if (!user) {
    const { data, error } = await admin.auth.admin.createUser({
      email: DEMO_EMAIL,
      email_confirm: true,
      user_metadata: { full_name: "Alex Rivera" },
    });
    if (error) throw error;
    user = data.user;
    console.log(`Created demo user ${DEMO_EMAIL}`);
  } else {
    console.log(`Reusing demo user ${DEMO_EMAIL}`);
  }

  const client = postgres(required("DATABASE_URL"), { prepare: false, max: 1 });
  const db = drizzle({ client, schema });

  try {
    // 2. Upload a cover image (optional: skipped if the bucket rejects SVG).
    let coverUrl: string | null = null;
    const coverPath = `${user.id}/demo-cover.svg`;
    const { error: uploadError } = await admin.storage
      .from("entry-images")
      .upload(coverPath, new Blob([COVER_SVG], { type: "image/svg+xml" }), { upsert: true, contentType: "image/svg+xml" });
    if (uploadError) {
      console.warn(`Skipping cover image: ${uploadError.message}`);
    } else {
      coverUrl = admin.storage.from("entry-images").getPublicUrl(coverPath).data.publicUrl;
    }

    // 3. Replace the demo user's data (entries cascade with their categories).
    await db.transaction(async (tx) => {
      await tx.delete(schema.categories).where(eq(schema.categories.userId, user.id));
      await tx.delete(schema.profiles).where(eq(schema.profiles.userId, user.id));

      await tx.insert(schema.profiles).values({ userId: user.id, name: "Alex", surname: "Rivera" });

      const inserted = await tx
        .insert(schema.categories)
        .values(CATEGORIES.map(({ name, icon }) => ({ userId: user.id, name, icon })))
        .returning({ id: schema.categories.id, name: schema.categories.name });

      const categoryIds = Object.fromEntries(
        CATEGORIES.map(({ key, name }) => [key, inserted.find((row) => row.name === name)!.id]),
      ) as Record<CategoryKey, string>;

      await tx.insert(schema.entries).values(
        ENTRIES.map((entry) => {
          const content = entry.content(coverUrl);
          return {
            userId: user.id,
            categoryId: categoryIds[entry.category],
            title: entry.title,
            content,
            excerpt: toExcerpt(content),
            createdAt: entry.created,
            updatedAt: entry.updated,
          };
        }),
      );
    });

    console.log(`Seeded ${CATEGORIES.length} categories and ${ENTRIES.length} entries.`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
