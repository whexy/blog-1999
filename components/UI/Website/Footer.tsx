import { RssIcon } from "@heroicons/react/24/outline";
import { feedPath, type Language } from "@/lib/site";

export default function Footer({ lang }: { lang: Language }) {
  return (
    <footer className="max-w-content mx-auto flex flex-wrap items-center justify-between gap-x-4 px-6 pt-4 pb-10 sm:px-12 print:hidden">
      <a
        className="nav-link inline-flex items-center gap-2 py-2"
        href={feedPath(lang)}
        type="application/rss+xml">
        <RssIcon aria-hidden className="size-5" />
        {lang === "zh"
          ? "订阅中文 RSS"
          : "Subscribe via RSS (English)"}
      </a>
      <a className="nav-link py-2" href="#top">
        {lang === "zh" ? "回到顶部 ↑" : "Back to top ↑"}
      </a>
    </footer>
  );
}
