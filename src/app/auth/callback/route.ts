import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/drizzle/drizzle";
import { profiles } from "@/lib/drizzle/schema";
import { getProfileByUserId } from "@/lib/data/profile";
import { SITE_URL } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

// In production, build redirects from the configured site URL rather than trusting forwarded headers.
const baseUrl = (request: NextRequest) =>
  process.env.NODE_ENV === "development" || !process.env.NEXT_PUBLIC_SITE_URL ? request.nextUrl.origin : SITE_URL;

/** Only allow same-site relative paths ("/x", not "//evil.com"). */
// Only same-origin paths: browsers treat "//host" and "/\host" as protocol-relative.
const safeNext = (value: string | null) => (value && /^\/(?![/\\])/.test(value) ? value : "/dashboard");

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  const origin = baseUrl(request);

  if (!code) return NextResponse.redirect(`${origin}/auth/error`);

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(`${origin}/auth/error`);

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(`${origin}/auth/error`);

  if (await getProfileByUserId(user.id)) {
    return NextResponse.redirect(`${origin}${next}`);
  }

  // Google gives us a name, so those users can skip the onboarding step.
  const metadata = user.user_metadata ?? {};
  const fullName = (metadata.full_name as string | undefined)?.trim() ?? "";
  const name = (metadata.given_name as string | undefined) || (metadata.first_name as string | undefined) || fullName.split(" ")[0] || "";
  const surname = (metadata.family_name as string | undefined) || (metadata.last_name as string | undefined) || fullName.split(" ").slice(1).join(" ") || "";

  if (user.app_metadata.provider === "google" && name && surname) {
    await db.insert(profiles).values({ userId: user.id, name, surname }).onConflictDoNothing();
    return NextResponse.redirect(`${origin}${next}`);
  }

  return NextResponse.redirect(`${origin}/auth/complete-profile`);
}
