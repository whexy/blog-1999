"use client";
import { useEffect, useRef } from "react";
import { NotionRenderer } from "react-notion-x";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { Block } from "notion-types";
import { defaultMapImageUrl } from "notion-utils";
import { useColorScheme } from "@/lib/useColorScheme";
import NotionTime from "./NotionTime";

const Code = dynamic(() =>
  import("react-notion-x/build/third-party/code").then(m => m.Code),
);
import { Collection } from "react-notion-x/build/third-party/collection";
const Equation = dynamic(() =>
  import("react-notion-x/build/third-party/equation").then(
    m => m.Equation,
  ),
);
const Modal = dynamic(
  () =>
    import("react-notion-x/build/third-party/modal").then(
      m => m.Modal,
    ),
  {
    ssr: false,
  },
);

/**
 * Maps an image to a www.notion.so/image URL that stays the same
 * between renders, because /notion-img caches by URL.
 */
const mapImageUrl = (url: string | undefined, block: Block) => {
  // Signed upload URLs change whenever Notion renews the signature;
  // the block's own source does not, and Notion resolves it too.
  const source =
    (block.type === "image" && block.properties?.source?.[0]?.[0]) ||
    url;
  // The default mapping leaves GIFs on their original host, which
  // /notion-img does not allow.
  if (source && /\.gif(?=$|\?|#)/.test(source)) {
    return `https://www.notion.so/image/${encodeURIComponent(source)}?table=block&id=${block.id}&cache=v2`;
  }
  return defaultMapImageUrl(source, block);
};

interface NotionImageWrapperProps {
  src: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  onLoad?: React.ReactEventHandler<HTMLImageElement>;
}

const NotionImageWrapper = ({
  src,
  alt,
  className,
  style,
  onLoad,
}: NotionImageWrapperProps) => {
  const ref = useRef<HTMLImageElement>(null);
  // react-notion-x attaches click-to-zoom in `onLoad`, which React
  // never calls for an image that finished loading before hydration.
  useEffect(() => {
    if (ref.current?.complete) {
      ref.current.dispatchEvent(new Event("load"));
    }
  }, []);
  // The /notion-img route caches images at the Cloudflare edge.
  // Inline data: URLs need no proxying.
  const imageSrc = src?.startsWith("data:")
    ? src
    : "/notion-img?url=" + encodeURIComponent(src);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      className={className}
      style={style}
      src={imageSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onLoad={onLoad}
    />
  );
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
      forceCustomImages={true}
      components={{
        nextImage: NotionImageWrapper,
        Code,
        Collection,
        Equation,
        Modal,
        PageLink: NotionPageLink,
        propertyCreatedTimeValue: renderCreatedTime,
        propertyLastEditedTimeValue: renderLastEditedTime,
      }}
      {...props}
    />
  );
}
