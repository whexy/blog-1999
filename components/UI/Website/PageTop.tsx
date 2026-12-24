/**
 * Marks the top of the document as the start of the page.
 *
 * On navigation, Next.js scrolls to the top only when the page
 * segment's top edge is outside the viewport, measured over the
 * page's top-level elements. Content below the sticky header and
 * padding stays "visible" after a small scroll, so the old offset
 * would carry over. This empty box sits at document y=0, so any
 * non-zero offset counts as off-screen. Render it as a top-level
 * element of the page (not inside a wrapper) with no positioned
 * ancestor, or Next stops seeing it at y=0.
 */
const PageTop = () => (
  <div aria-hidden className="pointer-events-none absolute top-0" />
);

export default PageTop;
