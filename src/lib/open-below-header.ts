import type { RegisteredRouter } from "@tanstack/react-router";

/**
 * Every page starts with the same tall header (photo, name, topic). The router opens a new page
 * at the very top, so a click in the nav would bring the header back each time. This opens it
 * at #content instead, just below the header, when the header was already scrolled away.
 *
 * Why not resetScroll={false} on the links: it keeps the old page's scroll position, so a click
 * at the end of the реферат would open the library somewhere in its middle.
 */
export function openBelowHeader(router: RegisteredRouter) {
  let below = false;

  // Runs right after the click, while the old page is still on screen. PUSH is a link; on
  // Back and Forward the router puts the page where you left it, so those stay as they are.
  router.history.subscribe(({ action }) => {
    below = action.type === "PUSH" && scrollY >= contentTop();
  });

  // The new page is in the DOM and the router has just scrolled to the top. The browser hasn't
  // drawn it yet, so the top is never seen.
  router.subscribe("onRendered", ({ pathChanged, toLocation }) => {
    if (!below || !pathChanged || toLocation.hash) return; // a #hash has its own place to go
    below = false;
    scrollTo({ top: contentTop(), behavior: "instant" });
  });
}

/** Where #content starts, in px from the top of the page, whatever the current scroll is. */
function contentTop(): number {
  const content = document.getElementById("content");
  return content ? content.getBoundingClientRect().top + scrollY : 0;
}
