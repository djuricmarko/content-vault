import "server-only";
import DOMPurify from "isomorphic-dompurify";

export { hasMeaningfulContent, toExcerpt, toPlainText } from "./text";

const STORAGE_PATH_MARKER = "/storage/v1/object/public/entry-images/";

export function sanitizeContent(html: string): string {
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
}

/** Storage object paths of images the user uploaded into this HTML, scoped to their own folder. */
export function extractOwnImagePaths(html: string, userId: string): string[] {
  const paths = new Set<string>();
  for (const match of html.matchAll(/<img[^>]+src="([^"]+)"/gi)) {
    const index = match[1].indexOf(STORAGE_PATH_MARKER);
    if (index === -1) continue;
    const path = decodeURIComponent(match[1].slice(index + STORAGE_PATH_MARKER.length));
    if (path.startsWith(`${userId}/`)) paths.add(path);
  }
  return [...paths];
}
