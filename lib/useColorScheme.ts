"use client";

import { useSyncExternalStore } from "react";

export type ColorScheme = "light" | "dark";

const darkQuery = "(prefers-color-scheme: dark)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(darkQuery);
  media.addEventListener("change", onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  return () => {
    media.removeEventListener("change", onChange);
    observer.disconnect();
  };
}

// Same rule as the dark variant in styles/frost/tokens.css:
// data-theme on <html> wins, otherwise the system preference.
function getSnapshot(): ColorScheme {
  const forced = document.documentElement.dataset.theme;
  if (forced === "light" || forced === "dark") return forced;
  return window.matchMedia(darkQuery).matches ? "dark" : "light";
}

const getServerSnapshot = (): ColorScheme => "light";

/**
 * The theme the page's tokens resolved to, for third-party
 * renderers that take a theme prop instead of reading CSS.
 */
export function useColorScheme(): ColorScheme {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
}
