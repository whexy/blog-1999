"use client";

import { useEffect } from "react";
import Giscus from "@giscus/react";
import { track } from "@/lib/analytics";
import type { Language } from "@/lib/site";
import { useColorScheme } from "@/lib/useColorScheme";

/** What the giscus iframe posts to this page. */
interface GiscusMessage {
  error?: string;
  discussion?: { totalCommentCount: number };
  viewer?: { login: string };
}

interface CommentProps {
  slug: string;
  /** Language of the page, not of the post body. */
  lang: Language;
}

const Comment = ({ slug, lang }: CommentProps) => {
  const scheme = useColorScheme();
  // giscus has no "commented" message, but with emitMetadata it
  // re-posts the discussion whenever it changes. A rise in the
  // top-level count may be anyone's comment: giscus also refetches on
  // focus, and its messages do not name the author.
  // A signed-out reader's viewer is giscus's GitHub App
  // ("giscus[bot]"). Replies are not counted: totalReplyCount only
  // covers loaded pages and grows on "load more".
  useEffect(() => {
    let count: number | undefined;
    const onMessage = (
      e: MessageEvent<{ giscus?: GiscusMessage }>,
    ) => {
      if (e.origin !== "https://giscus.app") return;
      const message = e.data?.giscus;
      // A post's first comment creates its discussion.
      if (message?.error?.includes("Discussion not found")) count = 0;
      const total = message?.discussion?.totalCommentCount;
      if (total === undefined) return;
      const signedIn =
        message.viewer && !message.viewer.login.endsWith("[bot]");
      if (count !== undefined && total > count && signedIn) {
        track("comment-added", { slug });
      }
      count = total;
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [slug]);

  return (
    <div className="mx-auto max-w-full px-2">
      <Giscus
        repo="whexy/whexy-blog-comments"
        repoId="R_kgDOGOIOyA"
        category="General"
        categoryId="DIC_kwDOGOIOyM4B_rnZ"
        mapping="specific"
        term={`posts/${slug}`}
        reactionsEnabled="0"
        emitMetadata="1"
        // Transparent so the thread sits on the canvas, not on
        // giscus's own blue-black panel.
        theme={scheme === "dark" ? "transparent_dark" : "light"}
        lang={lang === "zh" ? "zh-CN" : "en"}
        loading="lazy"
      />
    </div>
  );
};

export default Comment;
