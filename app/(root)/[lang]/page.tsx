import type { Metadata } from "next";
import PostsView from "@/components/UI/Homepage/PostPage";
import WelcomeCard from "@/components/UI/Homepage/WelcomeCard";
import PageTop from "@/components/UI/Website/PageTop";
import { defaultLocale, feedTypes, isLocale } from "@/lib/site";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export default async function LanguagePage({ params }: PageProps) {
  const { lang } = await params;

  const locale = isLocale(lang) ? lang : defaultLocale;
  return (
    <>
      <PageTop />
      <div className="-mt-4 sm:mt-0 sm:space-y-6">
        <WelcomeCard lang={locale} />
        <PostsView lang={locale} />
      </div>
    </>
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return {
    alternates: {
      types: feedTypes(lang),
      canonical: `/${lang}`,
      languages: { en: "/en", zh: "/zh", "x-default": "/en" },
    },
  };
}

export const dynamicParams = false;
