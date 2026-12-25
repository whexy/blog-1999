import "../../../styles/globals.css";
import "../../../styles/frost/prism-gruvbox.css";
import "katex/dist/katex.min.css";
import React from "react";
import Footer from "@/components/UI/Website/Footer";
import Header from "@/components/UI/Website/Header";
import Analytics from "@/components/Scripts/Analytics";
import { fontVariables } from "@/lib/fonts";
import {
  baseMetadata,
  baseViewport,
  locales,
  type Language,
} from "@/lib/site";

// The root layout for the blog lives under [lang] so that <html lang>
// can be set statically for every prerendered page.
export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: Language }>;
}) {
  const { lang } = await params;

  return (
    <html lang={lang} className={fontVariables}>
      <body>
        <Analytics />
        <Header lang={lang} />
        <main className="bg-canvas text-ink min-h-[80vh]">
          <div className="max-w-content mx-auto box-border flex w-full flex-col px-0 py-4 sm:px-4 sm:py-10">
            {children}
          </div>
        </main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}

export function generateStaticParams() {
  return locales.map(lang => ({ lang }));
}

export const metadata = baseMetadata;

export const viewport = baseViewport;
