import { bindings, defineConfig } from "@cloudflare/config/public";

export default defineConfig({
  worker: {
    name: "blog-1999",
    domains: ["whexy.com", "www.whexy.com"],
    workersDev: false,
    previewUrls: false,
    compatibilityDate: "2026-12-08",
    compatibilityFlags: [
      "nodejs_compat",
      "global_fetch_strictly_public",
    ],
    entrypoint: "./.open-next/worker.js",
    assets: { htmlHandling: "none" },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
    },
  },
});
