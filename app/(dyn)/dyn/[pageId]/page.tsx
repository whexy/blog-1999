import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPageTitle } from "notion-utils";
import NotionRenderer from "@/components/UI/Dyn/NotionClientRenderer";
import { getSitePage } from "@/lib/notion";
import metadata from "@/data/metadata";

export const revalidate = 600;

// Without this export Next.js renders the route on every request and
// ignores `revalidate`. Pages are rendered and cached on first visit.
export function generateStaticParams() {
  return [];
}

interface PageProps {
  params: Promise<{ pageId: string }>;
}

export default async function Page({ params }: PageProps) {
  const { pageId } = await params;
  const recordMap = await getSitePage(pageId);
  if (!recordMap) notFound();

  return <NotionRenderer fullPage={true} recordMap={recordMap} />;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { pageId } = await params;
  const recordMap = await getSitePage(pageId);
  if (!recordMap) notFound();

  const title = getPageTitle(recordMap);

  return {
    title: title,
    openGraph: {
      type: "article",
      title: title,
      authors: [metadata.author.name],
    },
    twitter: {
      card: "summary",
      site: metadata.author.twitter,
    },
  };
}
