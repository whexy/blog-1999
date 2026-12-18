import { cp, writeFile } from "node:fs/promises";
import sharp from "sharp";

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

// The original photo exceeds the Workers static asset limit of 25 MiB.
const photo = ".open-next/assets/images/aixcc/wenxuan_final.jpg";
const jpeg = await sharp(photo)
  .autoOrient()
  .jpeg({ quality: 90 })
  .toBuffer();
await writeFile(photo, jpeg);
