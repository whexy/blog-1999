import Image from "next/image";
import Link from "next/link";
import { GithubMark } from "@/components/UI/Graphic/icons/Github";
import type { Language } from "@/lib/site";
import helloPic from "@/public/img/face.png";

interface WelcomeCardProps {
  lang: Language;
  showButtons?: boolean;
}

export default function WelcomeCard({
  lang,
  showButtons = true,
}: WelcomeCardProps) {
  const NameTag = showButtons ? "h1" : "p";
  return (
    <div
      className={`glass-card max-sm:rounded-none max-sm:border-x-0 ${showButtons ? "px-6 py-5 sm:px-8 sm:py-6" : "mb-2.5 p-4"}`}>
      <div className="glass-tint from-blue-100/30 via-purple-50/20 to-pink-100/30" />
      <div className="glow-blob top-4 left-4 size-24 from-blue-200/20 to-cyan-200/20 blur-xl" />
      <div className="glow-blob right-6 bottom-4 size-20 from-purple-200/15 to-pink-200/15 blur-lg" />
      <div className="glass-shine" />
      <div className="relative z-10 flex items-center gap-4 sm:gap-6">
        <Image
          src={helloPic}
          alt=""
          className={`shrink-0 rounded-full object-cover shadow-sm ${showButtons ? "size-20 sm:size-28" : "size-16"}`}
          priority
          width={112}
          height={112}
        />
        <div>
          <NameTag
            className={`font-title text-ink leading-tight font-bold tracking-tight ${showButtons ? "text-2xl sm:text-3xl" : "text-lg"}`}>
            Wenxuan
          </NameTag>
          <p
            className={`font-article text-ink-soft mt-1 text-sm leading-relaxed ${showButtons ? "sm:text-base" : ""}`}>
            {lang === "zh"
              ? "美国西北大学网络安全研究员"
              : "Cybersecurity researcher at Northwestern University"}
          </p>
          {showButtons && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href="https://github.com/whexy"
                rel="me"
                className="btn-glass px-3">
                <GithubMark className="h-5 w-5" />
                GitHub
              </Link>
              <Link
                href="https://twitter.com/whexyshi"
                rel="me"
                className="btn-glass px-3">
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  viewBox="0 0 300 300"
                  fill="currentColor">
                  <path d="M178.57 127.15 290.27 0h-26.46l-97.03 110.38L89.34 0H0l117.13 166.93L0 300.25h26.46l102.4-116.59 81.8 116.59h89.34M36.01 19.54H76.66l187.13 262.13h-40.66" />
                </svg>
                <span className="sr-only">X</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
