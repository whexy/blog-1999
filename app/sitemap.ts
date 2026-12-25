import type { MetadataRoute } from "next";
import { getAllBlogPosts, getAvailableLanguages } from "@/lib/blog";
import { locales, postUrl, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllBlogPosts();
  const newest = posts[0]?.metadata.publishDate;

  const home: MetadataRoute.Sitemap = locales.map(lang => ({
    url: `${siteUrl}/${lang}`,
    lastModified: newest,
    alternates: {
      languages: Object.fromEntries(
        locales.map(l => [l, `${siteUrl}/${l}`]),
      ),
    },
  }));

  // One entry per existing (language, post) pair. Fallback URLs
  // (a post viewed in its missing language) are not listed; they
  // declare the real version as canonical.
  const entries: MetadataRoute.Sitemap = posts.map(
    ({ slug, metadata }) => ({
      url: postUrl(metadata.lang, slug),
      lastModified: metadata.publishDate,
      alternates: {
        languages: Object.fromEntries(
          getAvailableLanguages(slug).map(l => [l, postUrl(l, slug)]),
        ),
      },
    }),
  );

  return [...home, ...entries];
}
