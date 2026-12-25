"use client";

import { useEffect, useState } from "react";

import type { Language } from "@/lib/site";
import type { Heading } from "@/lib/toc";

interface JumpTableProps {
  headings: Heading[];
  /** Language of the page, not of the post body. */
  lang: Language;
}

const labels = {
  en: { nav: "Table of contents", title: "On this page" },
  zh: { nav: "目录", title: "本页目录" },
} as const;

/**
 * Wide-screen "jump table" (table of contents).
 *
 * Renders as a fixed sidebar in the right gutter of the centered
 * 720px article column, so it never shifts the article. Hidden below
 * the `xl` breakpoint, where there isn't room for a gutter. Tracks
 * the active section on scroll and smooth-scrolls on click.
 */
export default function JumpTable({
  headings,
  lang,
}: JumpTableProps) {
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map(h => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    // Not an IntersectionObserver: a jump (Home key, scrollbar drag)
    // can carry headings across its band between frames, which it
    // reports as no change.
    const update = () => {
      // The band starts below the sticky header.
      const bandTop = 96;
      const bandBottom = window.innerHeight * 0.3;
      // The first heading in the band, else the last one above it.
      let current = "";
      for (const el of elements) {
        const { top, bottom } = el.getBoundingClientRect();
        if (top > bandBottom) break;
        current = el.id;
        if (bottom >= bandTop) break;
      }
      setActiveId(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [headings]);

  if (headings.length < 2) return null;

  const handleClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    // Leave new-tab, new-window and download clicks to the browser.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
    history.replaceState(null, "", `#${id}`);
    setActiveId(id);
  };

  return (
    <nav
      aria-label={labels[lang].nav}
      className="fixed top-32 right-[max(1.5rem,calc((100vw-720px)/2-15rem))] z-10 hidden max-h-[70vh] w-56 overflow-y-auto font-sans xl:block">
      <p className="text-ink/40 mb-3 text-xs font-semibold tracking-wide uppercase">
        {labels[lang].title}
      </p>
      <ul className="border-rule space-y-1 border-l">
        {headings.map(h => {
          const active = h.id === activeId;
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                onClick={e => handleClick(e, h.id)}
                className={[
                  "-ml-px block border-l py-1 text-sm leading-snug transition-colors duration-200",
                  h.depth === 3 ? "pl-7" : "pl-4",
                  active
                    ? "border-[#d99] font-medium text-[#b66]"
                    : "text-ink-muted hover:text-ink-strong border-transparent",
                ].join(" ")}>
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
