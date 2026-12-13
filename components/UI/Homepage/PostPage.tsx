import Link from "next/link";
import { getAllBlogPosts } from "@/lib/blog";
import { postPath, type Language } from "@/lib/site";

export default function PostsView({ lang }: { lang: Language }) {
  const [latest, ...older] = getAllBlogPosts().filter(
    p => p.metadata.lang === lang,
  );
  if (!latest) return null;
  const selected = older.filter(p => p.metadata.featured);
  const years = Map.groupBy(
    older.filter(p => !p.metadata.featured),
    p => p.metadata.date.slice(0, 4),
  );
  const fullDate = new Intl.DateTimeFormat(lang, {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const shortDate = new Intl.DateTimeFormat(lang, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const zh = lang === "zh";

  return (
    <div className="paper px-6 py-7 sm:p-8">
      <Link
        href={postPath(lang, latest.slug)}
        className="group block">
        <div className="font-title text-ink-subtle flex items-baseline gap-3 text-sm">
          <span className="font-bold">
            {zh ? "最新文章" : "Latest"}
          </span>
          <time
            className="text-ink-muted"
            dateTime={latest.metadata.date}>
            {fullDate.format(new Date(latest.metadata.date))}
          </time>
        </div>
        <h2 className="font-title text-ink mt-2 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          <span className="border-accent/75 group-hover:bg-accent group-hover:text-on-accent border-b-4 transition-colors duration-150">
            {latest.metadata.title}
          </span>
        </h2>
        <p className="font-article text-ink-soft mt-3 text-base leading-relaxed text-pretty sm:text-lg">
          {latest.metadata.summary}
        </p>
      </Link>
      {selected.length > 0 && (
        <section className="border-rule mt-7 border-t pt-6">
          <h2 className="font-title text-ink-subtle mb-2 text-sm font-bold">
            {zh ? "精选文章" : "Selected Writing"}
          </h2>
          <ul>
            {selected.map(({ slug, metadata }) => (
              <li key={slug}>
                <Link
                  href={postPath(lang, slug)}
                  className="font-title text-ink hover:secondbg -mx-3 flex items-baseline justify-between gap-3 rounded-xl px-3 py-2.5 text-lg leading-snug font-bold transition-colors duration-150 sm:gap-4">
                  <span className="text-balance max-sm:tracking-tight">
                    {metadata.title}
                  </span>
                  <time
                    className="text-ink-muted shrink-0 text-sm font-normal whitespace-nowrap tabular-nums"
                    dateTime={metadata.date}>
                    {metadata.date.slice(0, 4)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {years.size > 0 && (
        <section className="mt-7">
          <h2 className="sr-only">
            {zh ? "更多文章" : "More Writing"}
          </h2>
          {Array.from(years, ([year, entries]) => (
            <section key={year} className="mt-5">
              <h3 className="font-title text-ink-muted mb-1 flex items-center gap-4 text-sm font-bold tabular-nums">
                {year}
                <span className="bg-rule h-px grow" />
              </h3>
              <ul>
                {entries.map(({ slug, metadata }) => (
                  <li key={slug}>
                    <Link
                      href={postPath(lang, slug)}
                      className="hover:secondbg -mx-3 block rounded-xl px-3 py-3 transition-colors duration-150">
                      <div className="flex items-baseline justify-between gap-3 sm:gap-4">
                        <h4 className="font-title text-ink text-base leading-snug font-bold text-balance">
                          {metadata.title}
                        </h4>
                        <time
                          dateTime={metadata.date}
                          className="font-title text-ink-muted shrink-0 text-sm whitespace-nowrap tabular-nums">
                          {shortDate.format(new Date(metadata.date))}
                        </time>
                      </div>
                      <p className="font-article text-ink-subtle mt-1 text-sm leading-relaxed text-balance sm:text-pretty">
                        {metadata.summary}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </section>
      )}
    </div>
  );
}
