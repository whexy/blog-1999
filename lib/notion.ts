import { cache } from "react";
import { NotionAPI } from "notion-client";
import type { ExtendedRecordMap } from "notion-types";
import { getBlockValue, parsePageId } from "notion-utils";

// Notion blocks requests with the default Node.js User-Agent
// (returns 403 Forbidden), so we send a browser UA instead.
export const notion = new NotionAPI({
  ofetchOptions: {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    },
  },
});

/** Root page of the `/dyn` section. */
export const rootPageId = "c7308a295d2b4a08929d8f6da207260c";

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

/**
 * Fetches a Notion page, deduplicated per request so that
 * `generateMetadata` and the page component share one fetch
 * (notion-client uses ofetch, which Next.js does not dedupe).
 */
export const getPage = cache(
  async (pageId: string): Promise<ExtendedRecordMap> =>
    withoutUnusedFields(await notion.getPage(pageId)),
);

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

const getSpaceId = (
  recordMap: ExtendedRecordMap,
  pageId: string,
): string | undefined =>
  getBlockValue(recordMap.block[pageId])?.space_id;

/**
 * Fetches a page only if it belongs to the site's Notion
 * workspace (same `space_id` as the root page). Returns
 * `undefined` for malformed ids and for missing or foreign pages,
 * so arbitrary public Notion pages cannot be rendered under this
 * domain. Network/API errors are thrown: a cached 404 would hide
 * an existing page.
 */
export const getSitePage = cache(
  async (
    rawPageId: string,
  ): Promise<ExtendedRecordMap | undefined> => {
    const pageId = parsePageId(rawPageId);
    if (!pageId) return undefined;

    const [recordMap, rootRecordMap] = await Promise.all([
      getPage(pageId).catch((error: unknown) => {
        if (isMissingPage(error)) return undefined;
        throw error;
      }),
      getPage(rootPageId),
    ]);
    if (!recordMap) return undefined;

    const spaceId = getSpaceId(recordMap, pageId);
    const rootSpaceId = getSpaceId(
      rootRecordMap,
      parsePageId(rootPageId),
    );
    if (!spaceId || !rootSpaceId || spaceId !== rootSpaceId) {
      return undefined;
    }
    return recordMap;
  },
);
