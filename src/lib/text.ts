// Pure HTML-to-text helpers, safe to import from server code and Node scripts.

const EXCERPT_LENGTH = 200;

const decodeEntities = (text: string) =>
  text
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");

// Block boundaries become spaces; inline tags (<strong>, <a>…) vanish so "<b>word</b>." stays "word.".
const BLOCK_TAG = /<\/?(?:p|div|h[1-6]|li|ul|ol|blockquote|pre|br|hr|tr|td|th|label)\b[^>]*>/gi;

export function toPlainText(html: string): string {
  return decodeEntities(html.replace(BLOCK_TAG, " ").replace(/<[^>]+>/g, ""))
    .replace(/\s+/g, " ")
    .trim();
}

export function toExcerpt(html: string): string {
  const text = toPlainText(html);
  return text.length > EXCERPT_LENGTH ? `${text.slice(0, EXCERPT_LENGTH - 1).trimEnd()}…` : text;
}

/** An editor emits `<p></p>` when empty, so check for real text or an image. */
export function hasMeaningfulContent(html: string): boolean {
  return toPlainText(html).length > 0 || /<img\s/i.test(html);
}

/**
 * Tiptap's TrailingNode appends an empty paragraph after a trailing list or image on the
 * first transaction (even a selection change), which is not a real edit.
 */
export function withoutTrailingParagraphs(html: string): string {
  return html.replace(/(?:<p><\/p>)+$/, "");
}

export function formatEntryCount(count: number): string {
  return `${count} ${count === 1 ? "entry" : "entries"}`;
}
