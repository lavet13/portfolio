import type { ViewedImage } from "../components/image-viewer";

/**
 * The image a click in a converted document landed on, or null. Any image of the
 * document opens (captioned figures and a report's appendix slides alike); currentSrc
 * is the file the browser actually shows, and width/height its pixel size, so the viewer
 * can scale it up while keeping its proportions.
 */
export function imageFromClick(target: EventTarget): ViewedImage | null {
  if (!(target instanceof HTMLImageElement) || !target.closest(".doc"))
    return null;
  // a lazy image clicked before it finished loading has no currentSrc and no natural size
  // yet: then take src and the width/height attributes the converter writes
  return {
    src: target.currentSrc || target.src,
    alt: target.alt || "Рисунок",
    width: target.naturalWidth || Number(target.getAttribute("width")) || undefined,
    height: target.naturalHeight || Number(target.getAttribute("height")) || undefined,
  };
}
