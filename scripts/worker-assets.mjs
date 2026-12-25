import {
  copyFile,
  cp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import sharp from "sharp";
import legacyImages from "../data/legacy-images.json" with { type: "json" };

// MDX and Typst run during next build and require a real filesystem.
await cp(
  ".open-next/cache",
  ".open-next/assets/cdn-cgi/_next_cache",
  {
    recursive: true,
    filter: path =>
      !path.endsWith("/__fetch") && !path.endsWith("/dyn.cache"),
  },
);

// OpenNext routes unmatched URLs and unknown post slugs to /404, then
// boots the whole Next.js server to answer them. That takes far more
// than the 10 ms of CPU a request gets on Workers Free, so the Worker
// serves the prerendered page itself.
await copyFile(
  ".next/server/app/_not-found.html",
  ".open-next/assets/cdn-cgi/_next_cache/404.html",
);
const worker = ".open-next/worker.js";
const source = await readFile(worker, "utf8");
const bootServer =
  "            // @ts-expect-error: resolved by wrangler build\n";
if (source.split(bootServer).length !== 2) {
  throw new Error(`Cannot find where ${worker} boots Next.js`);
}
await writeFile(
  worker,
  source.replace(
    bootServer,
    `            if (
                (request.method === "GET" || request.method === "HEAD") &&
                new URL(reqOrResp.url).pathname === "/404"
            ) {
                const page = await env.ASSETS.fetch(
                    "http://assets.local/cdn-cgi/_next_cache/404.html",
                );
                if (page.ok) {
                    return new Response(page.body, {
                        status: 404,
                        headers: {
                            "content-type": "text/html; charset=utf-8",
                            "cache-control":
                                "private, no-cache, no-store, max-age=0, must-revalidate",
                        },
                    });
                }
            }
${bootServer}`,
  ),
);

// Workers serves static assets before Next.js rewrites run.
const assets = ".open-next/assets";
const pictures = `${assets}/post-pictures`;
await cp(pictures, `${assets}/images`, { recursive: true });
await rm(pictures, { recursive: true });

// The original photo exceeds the Workers static asset limit of 25 MiB.
const photo = `${assets}/images/aixcc/wenxuan_final.jpg`;
const jpeg = await sharp(photo)
  .autoOrient()
  .jpeg({ quality: 90 })
  .toBuffer();
await writeFile(photo, jpeg);

for (const [from, to] of Object.entries(legacyImages)) {
  await cp(`${assets}/${to}`, `${assets}/${from}`);
}
