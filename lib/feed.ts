import RSS from "rss";
import { getAllBlogPosts } from "@/lib/blog";
import {
  type Language,
  feedPath,
  postPath,
  postUrl,
  siteUrl,
} from "@/lib/site";

export function blogFeed(lang?: Language) {
  // An Umami pixel, counting feed readers that render item images.
  const pixelUrl = process.env.UMAMI_FEED_PIXEL_URL;

  const feed = new RSS({
    title: lang
      ? `Whexy Blog (${lang === "zh" ? "中文" : "English"})`
      : "Whexy Blog",
    language: lang,
    description: "a student obsessed with the computing world",
    feed_url: siteUrl + (lang ? feedPath(lang) : "/feed.xml"),
    site_url: lang ? `${siteUrl}/${lang}` : siteUrl,
    image_url: `${siteUrl}/img/face.png`,
    copyright: "Whexy",
  });

  for (const post of getAllBlogPosts()) {
    if (lang && post.metadata.lang !== lang) continue;
    const url = postUrl(post.metadata.lang, post.slug);
    let description = post.metadata.summary;
    if (pixelUrl) {
      // A distinct pixel URL per item, so reader image proxies don't
      // serve every item from one cached fetch.
      const pixel = new URL(pixelUrl);
      pixel.searchParams.set(
        "post",
        postPath(post.metadata.lang, post.slug),
      );
      description += `<img src="${pixel}" width="1" height="1" alt="" />`;
    }
    feed.item({
      title: post.metadata.title,
      description,
      url,
      guid: url,
      date: post.metadata.publishDate,
    });
  }

  return new Response(feed.xml({ indent: true }), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
