/**
 * Whether the site has a photo (src/content/photo.* exists). Not a variable: Vite replaces
 * it with true or false at build time, from `define` in vite.config.ts.
 */
declare const __HAS_PHOTO__: boolean;

/** Whether the site has a video (public/video.mp4 exists). Replaced the same way. */
declare const __HAS_VIDEO__: boolean;
