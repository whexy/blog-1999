import fs from "fs";
import path from "path";
import { CORE_SCHEMA, load } from "js-yaml";
import { locales, type Language } from "@/lib/site";

export type { Language } from "@/lib/site";

export type Metadata = {
  title: string;
  summary: string;
  /** Publish instant as an ISO-8601 string (for sorting, feeds). */
  publishDate: string;
  /** Calendar date from metadata.yaml (`YYYY-MM-DD`). */
  date: string;
  lang: Language;
  series?: string;
  featured: boolean;
};

export type BlogPost = {
  slug: string;
  metadata: Metadata;
  content: string;
};

const blogPostDir = "data/blog";
const isProduction = process.env.NODE_ENV === "production";

/**
 * Turn a calendar date (`YYYY-MM-DD`) into a publish instant.
 *
 * Posts before 2022 were written in Beijing (UTC+8) and are pinned
 * to local midnight there. Later posts were written in Chicago; they
 * are pinned to local noon (CST, UTC-6), which stays on the same
 * calendar day whether or not daylight saving time is in effect.
 */
function parseDate(dateString: string, file: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
  if (!m) {
    throw new Error(
      `Invalid publishDate "${dateString}" in ${file} ` +
        "(expected YYYY-MM-DD)",
    );
  }
  const year = Number(m[1]);
  const time = year < 2022 ? "T00:00:00+08:00" : "T12:00:00-06:00";
  const instant = new Date(`${dateString}${time}`);
  if (
    isNaN(instant.getTime()) ||
    new Date(dateString).toISOString().slice(0, 10) !== dateString
  ) {
    throw new Error(`Invalid publishDate "${dateString}" in ${file}`);
  }
  return instant.toISOString();
}

interface Translation {
  title: string;
  summary: string;
  series?: string;
}

type PostMetadata = {
  publishDate: string;
  featured?: boolean;
} & Partial<Record<Language, Translation>>;

function readPost(dir: string, slug: string): BlogPost[] {
  const folder = path.join(dir, slug);
  const file = path.join(folder, "metadata.yaml");
  let meta: PostMetadata;
  try {
    // Keep date-only scalars as calendar strings until parseDate applies the post's timezone.
    meta = load(fs.readFileSync(file, "utf8"), {
      schema: CORE_SCHEMA,
      filename: file,
    });
  } catch (error) {
    throw new Error(`Cannot read ${file}`, { cause: error });
  }

  const publishDate = parseDate(meta?.publishDate, file);
  if (
    meta.featured !== undefined &&
    typeof meta.featured !== "boolean"
  ) {
    throw new Error(`Expected a boolean for featured in ${file}`);
  }
  const posts: BlogPost[] = [];
  for (const lang of locales) {
    const translation = meta[lang];
    const body = path.join(folder, `${lang}.md`);
    if (!translation && !fs.existsSync(body)) continue;
    if (
      typeof translation?.title !== "string" ||
      !translation.title.trim() ||
      typeof translation.summary !== "string" ||
      !translation.summary.trim()
    ) {
      throw new Error(`Missing ${lang} title or summary in ${file}`);
    }
    const content = fs.readFileSync(body, "utf8").trim();
    if (!content) throw new Error(`Empty post: ${body}`);
    posts.push({
      slug,
      metadata: {
        ...translation,
        lang,
        publishDate,
        date: meta.publishDate,
        featured: meta.featured === true,
      },
      content,
    });
  }
  if (!posts.length) throw new Error(`No translations in ${file}`);
  return posts;
}

/** Newest first; ties broken by slug, then language. */
function comparePosts(a: BlogPost, b: BlogPost): number {
  return (
    b.metadata.publishDate.localeCompare(a.metadata.publishDate) ||
    a.slug.localeCompare(b.slug) ||
    a.metadata.lang.localeCompare(b.metadata.lang)
  );
}

let cache: BlogPost[] | undefined;

export function clearBlogCache(): void {
  cache = undefined;
}

export function getAllBlogPosts(): BlogPost[] {
  if (cache) return cache;
  const dir = path.join(process.cwd(), blogPostDir);
  const posts = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(
      entry => entry.isDirectory() && !entry.name.startsWith("."),
    )
    .flatMap(entry => readPost(dir, entry.name))
    .sort(comparePosts);

  // Nested edits do not update the parent directory's mtime.
  if (isProduction) cache = posts;
  return posts;
}

/**
 * Find a post by slug, preferring the requested language and falling
 * back to any other available language.
 */
export function getBlogPost(
  slug: string,
  lang: Language = "en",
): BlogPost | undefined {
  const all = getAllBlogPosts();
  return (
    all.find(p => p.slug === slug && p.metadata.lang === lang) ??
    all.find(p => p.slug === slug)
  );
}

export function getAvailableLanguages(slug: string): Language[] {
  const all = getAllBlogPosts();
  const langs = new Set<Language>();
  for (const p of all) {
    if (p.slug === slug) langs.add(p.metadata.lang);
  }
  return [...langs];
}

/** Posts of a series in one language, oldest first. */
export function getSeriesPosts(
  series: string,
  lang: Language,
): BlogPost[] {
  return getAllBlogPosts()
    .filter(
      p => p.metadata.series === series && p.metadata.lang === lang,
    )
    .reverse();
}

/** All distinct post slugs, newest first. */
export function getAllSlugs(): string[] {
  return [...new Set(getAllBlogPosts().map(p => p.slug))];
}
