import Image from "next/image";
import twemoji from "msemoji";

interface TwemojiProps {
  emoji: string;
}

// msemoji has no flag artwork and returns flags as plain text.
const flags: Record<string, string> = {
  "🇩🇪": "/img/flag-de.svg",
};

const Twemoji = ({ emoji }: TwemojiProps) =>
  flags[emoji] ? (
    <span className="not-prose">
      <Image src={flags[emoji]} alt={emoji} width={96} height={58} />
    </span>
  ) : (
    <span
      className="not-prose"
      dangerouslySetInnerHTML={{
        __html: twemoji.parse(emoji, {
          folder: "Color",
          ext: ".svg",
        }) as unknown as string,
      }}
    />
  );

export default Twemoji;
