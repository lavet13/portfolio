import { useNavigate } from "@tanstack/react-router";
import type { MouseEvent } from "react";

/**
 * Links to a place on the same page: the contents list, the headings, a citation "[3]" and its
 * source. In a converted document they are plain <a>. Left to the browser, a click changes the
 * hash on its own and the router answers with a whole-page transition; this sends a plain click
 * through the router instead, which only scrolls.
 *
 * Returns a click handler for the element around the text (the реферат, a work on /library/).
 */
export function useSectionLinks() {
  const navigate = useNavigate();

  return function handleClick(e: MouseEvent<HTMLElement>) {
    const plainClick =
      e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
    const link = e.target instanceof Element ? e.target.closest("a") : null;
    if (!plainClick || !link) return;
    const url = new URL(link.href); // .href: the full URL, already resolved against <base>
    // another site or another page: the browser's job
    if (url.origin !== location.origin || url.pathname !== location.pathname)
      return;
    if (!url.hash) return;
    e.preventDefault();
    const id = decodeURIComponent(url.hash.slice(1)); // "#3-2-%D0%BE…" → "3-2-обзор…"
    if (/^(source|cite)-/.test(id)) flash(id);
    if (url.hash === location.hash) {
      // already in the address bar: navigating to the same URL makes the router reload the
      // page, with the whole-page transition, ignoring viewTransition: false. Just scroll.
      document.getElementById(id)?.scrollIntoView(scrollOptions());
      return;
    }
    void navigate({
      to: "./", // this page
      hash: id,
      viewTransition: false, // a jump within the page shouldn't fade the whole page
      hashScrollIntoView: scrollOptions(),
    });
  };
}

/** Tints a source or a citation for a moment, so it's clear which one the link meant. */
function flash(id: string) {
  document.getElementById(id)?.animate(
    [
      { background: "color-mix(in oklab, var(--stamp) 35%, transparent)" },
      { background: "transparent" },
    ],
    { duration: 3500, easing: "ease-in" },
  );
}

/** Smooth scrolling for jumps within the page, unless the system asks for less motion. */
function scrollOptions(): ScrollIntoViewOptions {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return { behavior: reduce ? "instant" : "smooth", block: "start" };
}
