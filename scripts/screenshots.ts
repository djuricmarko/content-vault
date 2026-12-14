/**
 * Captures the README screenshots from a running app.
 *
 *   npm run build && npm run start      # in one terminal (prod build: no dev overlay)
 *   npm run db:seed:demo && npm run screenshots
 *
 * Signs in as the demo user without email: an admin-generated token hash is verified
 * through @supabase/ssr, which yields correctly encoded session cookies for the browser.
 * Set PLAYWRIGHT_CHROMIUM_EXECUTABLE to use a local Chromium-based browser instead of
 * Playwright's bundled one (`npx playwright install chromium`).
 */
import { mkdir } from "node:fs/promises";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";

const BASE_URL = (process.env.SCREENSHOT_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const DEMO_EMAIL = process.env.DEMO_EMAIL ?? "demo@contentvault.local";
const OUT_DIR = "docs/screenshots";

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

type Theme = "light" | "dark";

const required = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Add it to .env (see .env.example).`);
  return value;
};

async function getSessionCookies() {
  const supabaseUrl = required("NEXT_PUBLIC_SUPABASE_URL");
  const admin = createClient(supabaseUrl, required("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email: DEMO_EMAIL });
  if (error) throw new Error(`Could not create a sign-in link for ${DEMO_EMAIL}. Run "npm run db:seed:demo" first. (${error.message})`);

  let jar: { name: string; value: string }[] = [];
  const supabase = createServerClient(supabaseUrl, required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), {
    cookies: {
      getAll: () => jar,
      setAll: (cookies) => {
        const names = new Set(cookies.map((cookie) => cookie.name));
        jar = [...jar.filter((cookie) => !names.has(cookie.name)), ...cookies.map(({ name, value }) => ({ name, value }))];
      },
    },
  });

  const { error: verifyError } = await supabase.auth.verifyOtp({ token_hash: data.properties.hashed_token, type: "email" });
  if (verifyError) throw verifyError;

  const { hostname } = new URL(BASE_URL);
  return jar
    .filter((cookie) => cookie.value)
    .map((cookie) => ({ ...cookie, domain: hostname, path: "/", sameSite: "Lax" as const }));
}

async function newContext(
  browser: Browser,
  { theme, viewport, cookies, view = "list" }: { theme: Theme; viewport: typeof DESKTOP; cookies?: Awaited<ReturnType<typeof getSessionCookies>>; view?: "list" | "grid" },
) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    colorScheme: theme,
    reducedMotion: "reduce",
    isMobile: viewport === MOBILE,
    hasTouch: viewport === MOBILE,
  });
  await context.addInitScript((value) => localStorage.setItem("theme-preference", value), theme);

  const { hostname } = new URL(BASE_URL);
  await context.addCookies([
    { name: "entries_view", value: view, domain: hostname, path: "/", sameSite: "Lax" },
    { name: "sidebar_open", value: "1", domain: hostname, path: "/", sameSite: "Lax" },
    ...(cookies ?? []),
  ]);
  return context;
}

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

async function shoot(page: Page, name: string) {
  await settle(page);
  await page.screenshot({ path: `${OUT_DIR}/${name}.png` });
  console.log(`  ✓ ${name}.png`);
}

async function openEntry(page: Page, title: string) {
  await page.goto(`${BASE_URL}/dashboard`);
  await page.getByRole("link", { name: new RegExp(title) }).first().click();
  await page.waitForURL(/\/dashboard\/entry\//);
  await page.locator(".ProseMirror").waitFor();
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const cookies = await getSessionCookies();
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined });
  const contexts: BrowserContext[] = [];

  try {
    console.log(`Capturing ${BASE_URL} → ${OUT_DIR}/`);

    // Signed out
    const guest = await newContext(browser, { theme: "light", viewport: DESKTOP });
    contexts.push(guest);
    const guestPage = await guest.newPage();
    await guestPage.goto(BASE_URL);
    await shoot(guestPage, "login");

    for (const theme of ["light", "dark"] as const) {
      const context = await newContext(browser, { theme, viewport: DESKTOP, cookies });
      contexts.push(context);
      const page = await context.newPage();

      await page.goto(`${BASE_URL}/dashboard`);
      await shoot(page, `dashboard-${theme}`);

      await openEntry(page, "Lisbon long weekend");
      await shoot(page, `entry-${theme}`);
    }

    const desktop = await newContext(browser, { theme: "light", viewport: DESKTOP, cookies, view: "grid" });
    contexts.push(desktop);
    const page = await desktop.newPage();

    await page.goto(`${BASE_URL}/dashboard`);
    await shoot(page, "dashboard-grid");

    await page.keyboard.press("ControlOrMeta+k");
    await page.getByRole("combobox").fill("pasta");
    await page.getByRole("option", { name: /lemon garlic pasta/i }).waitFor();
    await shoot(page, "command-palette");
    await page.keyboard.press("Escape");

    await openEntry(page, "Q3 planning");
    await page.locator(".ProseMirror ol li p").first().click({ clickCount: 3 });
    await shoot(page, "editor");

    const mobile = await newContext(browser, { theme: "dark", viewport: MOBILE, cookies });
    contexts.push(mobile);
    const mobilePage = await mobile.newPage();
    await mobilePage.goto(`${BASE_URL}/dashboard`);
    await shoot(mobilePage, "mobile-list");
    await mobilePage.getByRole("button", { name: "Open navigation" }).click();
    await mobilePage.getByRole("dialog", { name: "Navigation" }).waitFor();
    await shoot(mobilePage, "mobile-nav");
    await mobilePage.keyboard.press("Escape");
    await openEntry(mobilePage, "Weeknight lemon garlic pasta");
    await shoot(mobilePage, "mobile-entry");
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
