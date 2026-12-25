import "../../styles/globals.css";
import "../../styles/frost/prism-gruvbox.css";
import "katex/dist/katex.min.css";
import "./notion.css";
// core styles shared by all of react-notion-x (required)
import "react-notion-x/src/styles.css";
import React from "react";
import Footer from "@/components/UI/Website/Footer";
import Header from "@/components/UI/Website/Header";
import Analytics from "@/components/Scripts/Analytics";
import { fontVariables } from "@/lib/fonts";
import { baseMetadata, baseViewport } from "@/lib/site";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <Analytics />
        <Header />
        <main className="text-ink min-h-[80vh] bg-white">
          <div className="mx-auto flex max-w-175 flex-col">
            {children}
          </div>
        </main>
        <Footer lang="en" />
      </body>
    </html>
  );
}

export const metadata = baseMetadata;

export const viewport = baseViewport;
