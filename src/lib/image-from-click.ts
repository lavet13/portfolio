import type { ViewedImage } from "../components/image-viewer";

/**
 * The image a click in a converted document landed on, or null. Any image of the
 * document opens (captioned figures and a report's appendix slides alike); currentSrc
 * is the file the browser actually shows.
 */
export function imageFromClick(target: EventTarget): ViewedImage | null {
  if (!(target instanceof HTMLImageElement) || !target.closest(".doc"))
    return null;
  return { src: target.currentSrc, alt: target.alt || "Рисунок" };
}
