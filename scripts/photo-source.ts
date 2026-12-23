import { readdirSync } from "node:fs";

/** Where the original photo is committed (main only). */
export const PHOTO_DIR = "src/content";

/**
 * The original photo's file name in src/content (photo.jpg / .jpeg / .png / .webp / .avif),
 * or undefined when there is none, as on the template branch. Shared by scripts/photo.ts,
 * which makes the three sizes from it, and vite.config.ts, which tells the app whether
 * there is a photo at all.
 */
export function findPhoto(): string | undefined {
  return readdirSync(PHOTO_DIR).find((name) =>
    /^photo\.(jpe?g|png|webp|avif)$/i.test(name),
  );
}
