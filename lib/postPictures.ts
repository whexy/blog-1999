import path from "node:path";

const types = new Map([
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
  [".gif", "image/gif"],
  [".avif", "image/avif"],
]);

export function pictureType(file: string) {
  return types.get(path.extname(file).toLowerCase());
}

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
