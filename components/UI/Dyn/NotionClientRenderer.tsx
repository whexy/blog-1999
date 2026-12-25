"use client";
import { NotionRenderer } from "react-notion-x";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { Block } from "notion-types";
import { defaultMapImageUrl } from "notion-utils";
import { useColorScheme } from "@/lib/useColorScheme";
import NotionTime from "./NotionTime";

const Code = dynamic(() => import("./NotionCode"));
import { Collection } from "react-notion-x/build/third-party/collection";
const Equation = dynamic(() =>
  import("react-notion-x/build/third-party/equation").then(
    m => m.Equation,
  ),
);

/**
 * Maps an image to the /notion-img route, which caches it at the
 * Cloudflare edge by URL, so the URL must stay the same between
 * renders.
 */
const mapImageUrl = (url: string | undefined, block: Block) => {
  // Signed upload URLs change whenever Notion renews the signature;
  // the block's own source does not, and Notion resolves it too.
  const source =
    (block.type === "image" && block.properties?.source?.[0]?.[0]) ||
    url;
  // The default mapping leaves GIFs on their original host, which
  // /notion-img does not allow.
  const mapped =
    source && /\.gif(?=$|\?|#)/.test(source)
      ? `https://www.notion.so/image/${encodeURIComponent(source)}?table=block&id=${block.id}&cache=v2`
      : defaultMapImageUrl(source, block);
  // Inline data: URLs need no proxying.
  return !mapped || mapped.startsWith("data:")
    ? mapped
    : "/notion-img?url=" + encodeURIComponent(mapped);
};

// react-notion-x passes className ("notion-page-link", ...),
// style, etc.; forward everything to next/link.
const NotionPageLink = ({
  href,
  children,
  ...rest
}: React.ComponentProps<typeof Link>) => (
  <Link href={href} {...rest}>
    {children}
  </Link>
);

const renderCreatedTime = ({ block }: { block: Block }) => (
  <NotionTime timestamp={block.created_time} />
);

const renderLastEditedTime = ({ block }: { block: Block }) => (
  <NotionTime timestamp={block.last_edited_time} />
);

type RenderProps = Omit<
  React.ComponentProps<typeof NotionRenderer>,
  "darkMode"
>;

export default function NotionClientRenderer(props: RenderProps) {
  const darkMode = useColorScheme() === "dark";
  return (
    <NotionRenderer
      darkMode={darkMode}
      mapPageUrl={pageId => `/dyn/${pageId}`}
      mapImageUrl={mapImageUrl}
      components={{
        Code,
        Collection,
        Equation,
        PageLink: NotionPageLink,
        propertyCreatedTimeValue: renderCreatedTime,
        propertyLastEditedTimeValue: renderLastEditedTime,
      }}
      {...props}
    />
  );
}
