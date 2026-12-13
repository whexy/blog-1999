import type { NextConfig } from "next";

import legacyImages from "./data/legacy-images.json";

const config: NextConfig = {
  // Keep previously published image URLs working after the folder migration.
  async rewrites() {
    return Object.entries(legacyImages).map(([from, to]) => ({
      source: encodeURI(`/${from}`),
      destination: encodeURI(`/${to}`),
    }));
  },
  reactStrictMode: true,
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

export default config;
