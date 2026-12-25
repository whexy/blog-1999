import { cache } from "react";
import { NotionAPI } from "notion-client";
import type { ExtendedRecordMap } from "notion-types";
import { getBlockValue, parsePageId } from "notion-utils";

// Notion blocks requests with the default Node.js User-Agent
// (returns 403 Forbidden), so we send a browser UA instead.
const notion = new NotionAPI({
  ofetchOptions: {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    },
  },
});

/** Root page of the `/dyn` section. */
export const rootPageId = "c7308a295d2b4a08929d8f6da207260c";

/** Workspace of `rootPageId`; the two change together. */
const siteSpaceId = "cc133c14-f99b-42b7-95f1-962df99ac82a";

// Editor bookkeeping that react-notion-x never reads. It is close to
// half of a page's data, and every cached view parses and sends it.
const unusedBlockFields = [
  "crdt_data",
  "crdt_format_version",
  "version",
  "created_by_table",
  "last_edited_by_table",
  "file_ids",
  "permissions",
  "copied_from",
];

function withoutUnusedFields(
  recordMap: ExtendedRecordMap,
): ExtendedRecordMap {
  for (const id of Object.keys(recordMap.block)) {
    const block = getBlockValue(recordMap.block[id]);
    if (!block) continue;
    for (const field of unusedBlockFields) {
      Reflect.deleteProperty(block, field);
    }
  }
  return recordMap;
}

export const getPage = async (
  pageId: string,
): Promise<ExtendedRecordMap> =>
  withoutUnusedFields(await notion.getPage(pageId));

// notion-client reports a missing or private page as a plain Error,
// and Notion rejects an impossible id with 400 ValidationError.
function isMissingPage(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const { data } = error as { data?: { name?: string } };
  return (
    error.message.startsWith("Notion page not found") ||
    data?.name === "ValidationError"
  );
}

/**
 * Fetches a page only if it belongs to the site's Notion
 * workspace. Returns `undefined` for malformed ids and for missing
 * or foreign pages, so arbitrary public Notion pages cannot be
 * rendered under this domain. Network/API errors are thrown: a
 * cached 404 would hide an existing page.
 *
 * Deduplicated per request so that `generateMetadata` and the page
 * component share one fetch (notion-client uses ofetch, which
 * Next.js does not dedupe).
 */
export const getSitePage = cache(
  async (
    rawPageId: string,
  ): Promise<ExtendedRecordMap | undefined> => {
    const pageId = parsePageId(rawPageId);
    if (!pageId) return undefined;

    let recordMap: ExtendedRecordMap;
    try {
      recordMap = await getPage(pageId);
    } catch (error) {
      if (isMissingPage(error)) return undefined;
      throw error;
    }
    const block = getBlockValue(recordMap.block[pageId]);
    return block?.space_id === siteSpaceId ? recordMap : undefined;
  },
);
