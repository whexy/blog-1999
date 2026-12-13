import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { getAllSlugs } from "@/lib/blog";
import { pictureDir } from "@/lib/postPictures";

const types = new Map([
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
  [".gif", "image/gif"],
  [".avif", "image/avif"],
]);

export function generateStaticParams() {
  return getAllSlugs().flatMap(slug => {
    const dir = pictureDir(slug);
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true })
      .filter(
        entry =>
          entry.isFile() &&
          types.has(path.extname(entry.name).toLowerCase()),
      )
      .map(entry => ({ slug, file: entry.name }));
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; file: string }> },
) {
  const { slug, file } = await params;
  const type = types.get(path.extname(file).toLowerCase());
  if (
    !type ||
    path.basename(file) !== file ||
    !getAllSlugs().includes(slug)
  )
    notFound();
  const picture = path.join(pictureDir(slug), file);
  if (!existsSync(picture)) notFound();
  return new Response(new Uint8Array(readFileSync(picture)), {
    headers: { "Content-Type": type },
  });
}
