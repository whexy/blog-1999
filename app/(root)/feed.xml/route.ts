import { blogFeed } from "@/lib/feed";

export const dynamic = "force-static";

// Existing subscribers receive both languages.
export function GET() {
  return blogFeed();
}
