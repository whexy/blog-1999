"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

interface NotionTimeProps {
  timestamp: number;
}

/**
 * A moment in the reader's own timezone. The server cannot know that
 * zone, so it and the hydrating render agree on labeled UTC first.
 */
const NotionTime = ({ timestamp }: NotionTimeProps) => {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const date = new Date(timestamp);
  const text = date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    ...(!hydrated && { timeZone: "UTC", timeZoneName: "short" }),
  });

  return (
    <time dateTime={date.toISOString()}>
      {/* Some ICU versions put a narrow no-break space before AM/PM. */}
      {text.replace(/\s/g, " ")}
    </time>
  );
};

export default NotionTime;
