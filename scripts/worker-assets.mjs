import { cp, rm, writeFile } from "node:fs/promises";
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
