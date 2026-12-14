// Cookie-backed UI preferences, read on the server so the first paint matches.
export const SIDEBAR_COOKIE = "sidebar_open";
export const ENTRIES_VIEW_COOKIE = "entries_view";

export type EntriesView = "list" | "grid";

export function parseEntriesView(value: string | undefined): EntriesView {
  return value === "grid" ? "grid" : "list";
}

export function setPreferenceCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`;
}
