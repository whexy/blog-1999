import path from "node:path";

export function pictureDir(slug: string) {
  return path.join(
    /* turbopackIgnore: true */ process.cwd(),
    "data/blog",
    slug,
    "pics",
  );
}

export function postPicture(slug: string, src: string) {
  const name = decodeURIComponent(
    src.replace(/^\.\//, "").replace(/^pics\//, ""),
  );
  if (
    path.basename(name) !== name ||
    !name ||
    name === "." ||
    name === ".."
  ) {
    throw new Error(
      `Expected a picture in ${slug}/pics, received "${src}"`,
    );
  }
  return {
    file: path.join(pictureDir(slug), name),
    url: `/images/${slug}/${encodeURIComponent(name)}`,
  };
}
