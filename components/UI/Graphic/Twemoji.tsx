import Image from "next/image";

interface TwemojiProps {
  emoji: string;
}

// The artwork below has no flags, so each flag needs its own file.
const flags: Record<string, string> = {
  "🇩🇪": "/img/flag-de.svg",
};

const artwork =
  "https://raw.githubusercontent.com/zDaleZ/msemoji/main/src/Color";

// Files are named by code point. Only joined emoji (U+200D) keep the
// variation selector U+FE0F in the name.
const codePoints = (emoji: string) =>
  Array.from(
    emoji.includes("\u200D") ? emoji : emoji.replaceAll("\uFE0F", ""),
    char => char.codePointAt(0).toString(16),
  ).join("-");

const Twemoji = ({ emoji }: TwemojiProps) => (
  <span className="not-prose">
    {flags[emoji] ? (
      <Image src={flags[emoji]} alt={emoji} width={96} height={58} />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        draggable={false}
        alt={emoji}
        src={`${artwork}/${codePoints(emoji)}.svg`}
        loading="lazy"
      />
    )}
  </span>
);

export default Twemoji;
