import { blogFeed } from "@/lib/feed";
import { locales, type Language } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map(lang => ({ lang }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: Language }> },
) {
  const { lang } = await params;
  return blogFeed(lang);
}
