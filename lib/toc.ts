import type { Element, ElementContent, Root } from "hast";
import { visit } from "unist-util-visit";
import { createSlugger } from "@/lib/slug";

export type Heading = {
  id: string;
  text: string;
  depth: number; // 2 = h2, 3 = h3
};

function toText(node: ElementContent): string {
  if (node.type === "text") return node.value;
  return "children" in node ? node.children.map(toText).join("") : "";
}

/**
 * Give every heading an anchor id and collect h2/h3 for the table of
 * contents. `scroll-mt-24` offsets the sticky site header on jump.
 */
export function rehypeHeadings(headings: Heading[]) {
  return (tree: Root) => {
    const slug = createSlugger();
    visit(tree, "element", (node: Element) => {
      const depth = Number(/^h([1-6])$/.exec(node.tagName)?.[1]);
      // GFM's footnotes heading brings its own id.
      if (!depth || node.properties.id) return;
      const text = toText(node);
      const id = slug(text);
      node.properties = { id, className: ["scroll-mt-24"] };
      if (text.trim() && (depth === 2 || depth === 3)) {
        headings.push({ id, text, depth });
      }
    });
  };
}
