import Link from "next/link";
import { defaultLocale, type Language } from "@/lib/site";
import LanguageSwitcher from "./LanguageSwitcher";

interface HeaderProps {
  /**
   * Language of the current page. Omitted on routes outside
   * `[lang]` (e.g. `/dyn`), where the language switcher is hidden.
   */
  lang?: Language;
}

const Header = ({ lang }: HeaderProps) => {
  const homeLang = lang ?? defaultLocale;

  return (
    <header className="header-bar border-rule border-b print:hidden">
      <div className="max-w-content mx-auto flex flex-wrap items-center justify-between gap-x-8 gap-y-1 px-6 py-2 sm:px-4">
        <Link href={`/${homeLang}`} className="rounded-md">
          <div className="font-title text-2xl font-semibold text-black">
            whexy
          </div>
        </Link>
        <nav className="order-last flex w-full gap-6 pb-1 sm:order-none sm:mr-auto sm:w-auto sm:pb-0">
          <Link
            href={`/${homeLang}`}
            aria-current={lang ? "true" : undefined}
            className={`nav-link ${lang ? "nav-link-active" : ""}`}>
            {lang === "zh" ? "博客" : "Blog"}
          </Link>
          <Link
            href="/dyn"
            aria-current={lang ? undefined : "true"}
            className={`nav-link ${lang ? "" : "nav-link-active"}`}>
            Notion
          </Link>
          <Link
            href="https://shiwx.org"
            rel="me"
            className="nav-link">
            {lang === "zh" ? "关于" : "About"}
          </Link>
        </nav>

        {lang && <LanguageSwitcher lang={lang} />}
      </div>
    </header>
  );
};

export default Header;
