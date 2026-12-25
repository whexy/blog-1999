import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { join } from "node:path";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import type { NextConfig } from "next";

import { pictureDir, pictureType } from "./lib/postPictures";
import legacyImages from "./data/legacy-images.json";

// Stage post pictures separately so builds can refresh them without
// deleting unrelated files in public/images.
function publishPictures() {
  const output = "public/post-pictures";
  rmSync(output, { recursive: true, force: true });
  for (const slug of readdirSync("data/blog")) {
    const dir = pictureDir(slug);
    if (!existsSync(dir)) continue;
    mkdirSync(join(output, slug), { recursive: true });
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isFile() && pictureType(entry.name)) {
        copyFileSync(
          join(dir, entry.name),
          join(output, slug, entry.name),
        );
      }
    }
  }
}

const config: NextConfig = {
  // Keep previously published image URLs working after the folder migration.
  async rewrites() {
    return {
      beforeFiles: Object.entries(legacyImages).map(([from, to]) => ({
        source: encodeURI(`/${from}`),
        destination: encodeURI(`/${to}`),
      })),
      afterFiles:
        process.env.NODE_ENV === "development"
          ? []
          : [
              {
                source: "/images/:slug/:file",
                destination: "/post-pictures/:slug/:file",
              },
            ],
      fallback: [],
    };
  },
  reactStrictMode: true,
  experimental: { globalNotFound: true },
  // Next.js sends pages and link prefetches with only s-maxage and
  // stale-while-revalidate, so a browser may reuse a stored copy after
  // a release has removed the scripts and styles it names. The server
  // caches do not read this header. /notion-img sets its own policy.
  async headers() {
    return [
      {
        source: "/:path((?!_next/|notion-img).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source:
          "/post/openwrt-zhi-jie-jue-nan-ke-da-xiao-yuan-wang-deng-lu-nan-ti",
        destination: "/posts/SUSTechWifiLogin",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        port: "",
        pathname: "/u/**",
      },
      // Bilibili video thumbnails (URLs come from API data at runtime).
      new URL("https://i1.hdslb.com/**"),
      new URL("http://i1.hdslb.com/**"),
    ],
  },
};

export default function nextConfig(phase: string) {
  if (phase === PHASE_PRODUCTION_BUILD) publishPictures();
  return config;
}
