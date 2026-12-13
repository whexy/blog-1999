import { notFound } from "next/navigation";
import { blogFeed } from "@/lib/feed";
import { isLocale, locales } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map(lang => ({ lang }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string }> },
) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return blogFeed(lang);
}
