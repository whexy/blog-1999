/**
 * Deterministic, GitHub-style slugify used for heading anchor ids.
 */
function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-") // whitespace / underscores -> dash
    .replace(/[^\p{L}\p{N}-]+/gu, "") // drop everything but letters/numbers/dash
    .replace(/-{2,}/g, "-") // collapse repeated dashes
    .replace(/^-+|-+$/g, ""); // trim leading/trailing dashes
}

/** Repeated headings get a `-1`, `-2`, ... suffix. */
export function createSlugger() {
  const seen = new Map<string, number>();
  return function slug(text: string): string {
    const base = slugify(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };
}
