import dynamic from "next/dynamic";
import Link from "next/link";
import Prose from "@/components/Layouts/Prose";
import ReadTracker from "@/components/Scripts/ReadTracker";
import License from "@/components/UI/Blog/License";
import Series from "@/components/UI/Blog/Series";
import WelcomeCard from "@/components/UI/Homepage/WelcomeCard";
import PageTop from "@/components/UI/Website/PageTop";
import { createMDXComponents } from "@/components/MDX/MDXComponents";
import metadata from "@/data/metadata";
import {
  getAllSlugs,
  getAvailableLanguages,
  getBlogPost,
  getSeriesPosts,
} from "@/lib/blog";
import { extractHeadings } from "@/lib/toc";
import { feedTypes, isLocale, postPath } from "@/lib/site";
import { compile, run } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";

// rehype and remark plugins
import rehypePrism from "rehype-prism-plus";
import rehypeCodeTitles from "rehype-code-titles";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkUnwrapImages from "remark-unwrap-images";
import remarkMath from "remark-math";
import { remarkTypst } from "@/lib/remark-typst";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

const Comment = dynamic(() => import("@/components/UI/Blog/Comment"));
const JumpTable = dynamic(
  () => import("@/components/UI/Blog/JumpTable"),
);

const fallbackNote = {
  en: "This post is only available in Chinese.",
  zh: "本文仅有英文版本。",
} as const;

interface PageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export default async function LanguagePost({ params }: PageProps) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const post = getBlogPost(slug, lang);
  if (!post) notFound();

  // Compile and render MDX content
  const compiled = await compile(post.content, {
    outputFormat: "function-body",
    rehypePlugins: [
      rehypeCodeTitles,
      rehypePrism as unknown,
      rehypeKatex as unknown,
    ],
    remarkPlugins: [
      remarkTypst,
      remarkGfm,
      remarkMath,
      remarkUnwrapImages,
    ],
  });

  const { default: MDXContent } = await run(compiled, runtime);

  const postLang = post.metadata.lang;
  const headings = extractHeadings(post.content);
  const seriesPosts = post.metadata.series
    ? getSeriesPosts(post.metadata.series, postLang).map(p => ({
        slug: p.slug,
        title: p.metadata.title,
      }))
    : [];
  const series = post.metadata.series && (
    <Series
      slug={post.slug}
      series={post.metadata.series}
      posts={seriesPosts}
      lang={postLang}
    />
  );

  return (
    <>
      <PageTop />
      <div>
        <JumpTable headings={headings} lang={lang} />
        <WelcomeCard lang={lang} showButtons={false} />
        <div>
          <article
            lang={postLang === lang ? undefined : postLang}
            className="font-article pb-5 sm:pt-10">
            <Prose>
              {postLang !== lang && (
                <p
                  lang={lang}
                  className="font-sans text-sm opacity-60">
                  <Link href={postPath(postLang, post.slug)}>
                    {fallbackNote[lang]}
                  </Link>
                </p>
              )}
              <h1>{post.metadata.title}</h1>
              <div className="-mt-5 flex items-center justify-between pb-5 font-sans text-sm lg:text-base">
                <div className="inline-flex items-center space-x-1">
                  <div>{metadata.author.name} / </div>
                  <time dateTime={post.metadata.date}>
                    {new Date(post.metadata.date).toLocaleDateString(
                      postLang,
                      {
                        dateStyle: "long",
                        timeZone: "UTC",
                      },
                    )}
                  </time>
                </div>
              </div>
              {series}
              <MDXContent components={createMDXComponents(slug)} />
              <ReadTracker slug={post.slug} lang={postLang} />
              {series}
              <License />
            </Prose>
          </article>
          <div className="pb-10">
            <Comment slug={post.slug} lang={lang} />
          </div>
        </div>
      </div>
    </>
  );
}

// The Worker has no data/blog to read, so unknown slugs must 404
// without rendering.
export const dynamicParams = false;

// Every slug is generated for both languages (the parent layout
// supplies `lang`); a post missing in one language falls back to the
// other and points its canonical URL there.
export async function generateStaticParams() {
  return getAllSlugs().map(slug => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const post = getBlogPost(slug, lang);
  if (!post) notFound();

  const languages = Object.fromEntries(
    getAvailableLanguages(slug).map(l => [l, postPath(l, slug)]),
  );

  return {
    title: post.metadata.title,
    description: post.metadata.summary,
    alternates: {
      types: feedTypes(lang),
      canonical: postPath(post.metadata.lang, slug),
      languages,
    },
    openGraph: {
      type: "article",
      locale: post.metadata.lang === "zh" ? "zh_CN" : "en_US",
      url: postPath(post.metadata.lang, slug),
      title: post.metadata.title,
      description: post.metadata.summary,
      publishedTime: post.metadata.publishDate,
      authors: [metadata.author.name],
    },
    twitter: {
      card: "summary",
      site: metadata.author.twitter,
      description: post.metadata.summary,
    },
  };
}
