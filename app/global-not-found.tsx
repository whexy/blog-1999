import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import { baseMetadata, baseViewport } from "@/lib/site";
import NotFound from "./not-found";

// Unmatched URLs belong to neither root layout, so this page brings
// its own document.
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <NotFound />
      </body>
    </html>
  );
}

export const metadata: Metadata = {
  ...baseMetadata,
  title: "Page Not Found | Whexy",
};

export const viewport = baseViewport;
