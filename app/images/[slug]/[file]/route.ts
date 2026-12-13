import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { getAllSlugs } from "@/lib/blog";
import { pictureDir, pictureType } from "@/lib/postPictures";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; file: string }> },
) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { slug, file } = await params;
  const type = pictureType(file);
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
