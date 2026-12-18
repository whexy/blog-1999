import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import staticAssets from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Notion pages change between builds. Keep runtime writes in the
// regional Cache API and let a miss render a fresh page.
const regional = withRegionalCache(
  {
    name: "notion",
    get: async () => null,
    set: async () => {},
    delete: async () => {},
  },
  { mode: "long-lived", defaultLongLivedTtlSec: 600 },
);

export default defineCloudflareConfig({
  incrementalCache: {
    name: "blog",
    async get(key, type) {
      return (
        (await staticAssets.get(key, type)) ?? regional.get(key, type)
      );
    },
    set: (key, value, type) => regional.set(key, value, type),
    delete: key => regional.delete(key),
  },
  enableCacheInterception: true,
});
