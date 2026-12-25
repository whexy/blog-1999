import { cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import type { NextConfig } from "next";

import { pictureDir, pictureType } from "./lib/postPictures";

// Stage post pictures separately so builds can refresh them without
// deleting unrelated files in public/images.
function publishPictures() {
  const output = "public/post-pictures";
  rmSync(output, { recursive: true, force: true });
  for (const slug of readdirSync("data/blog")) {
    const dir = pictureDir(slug);
    if (!existsSync(dir)) continue;
    cpSync(dir, join(output, slug), {
      recursive: true,
      filter: src => src === dir || Boolean(pictureType(src)),
    });
  }
}

const config: NextConfig = {
  async rewrites() {
    return process.env.NODE_ENV === "development"
      ? []
      : [
          {
            source: "/images/:slug/:file",
            destination: "/post-pictures/:slug/:file",
          },
        ];
  },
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
    ],
  },
};

export default function nextConfig(phase: string) {
  if (phase === PHASE_PRODUCTION_BUILD) publishPictures();
  return config;
}
