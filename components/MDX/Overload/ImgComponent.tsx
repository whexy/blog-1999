import Image from "next/image";
import { readFileSync } from "fs";
import sizeOf from "image-size";
import { postPicture } from "@/lib/postPictures";

interface ImgComponentProps {
  postSlug: string;
  src?: string;
  alt?: string;
}

const Caption = ({ alt }: { alt?: string }) =>
  alt ? (
    <p className="pt-2 text-center font-sans text-sm opacity-80">
      {alt}
    </p>
  ) : null;

const ImgComponent = ({
  postSlug,
  src = "",
  alt = "",
}: ImgComponentProps) => {
  const { file, url } = postPicture(postSlug, src);
  const { width, height } = sizeOf(readFileSync(file));

  return (
    <div className="not-prose break-inside-avoid-page">
      <Image
        src={url}
        alt={alt}
        width={width}
        height={height}
        className="mx-auto rounded-lg"
      />
      <Caption alt={alt} />
    </div>
  );
};

export default ImgComponent;
