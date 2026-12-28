import { existsSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import { findPhoto } from "./scripts/photo-source.ts";

/**
 * Built pages get a <base href> from prerender.mjs, so relative URLs (./diss/figure-1.webp)
 * resolve from the site root on every page. The dev server serves index.html as it is, so give
 * it the same: <base href="/">. Without it, ./diss/… on the /diss/ page points at /diss/diss/….
 */
function devBase(): Plugin {
  return {
    name: "dev-base",
    apply: "serve", // the dev server only; for builds, prerender.mjs writes the <base>
    transformIndexHtml: () => [
      { tag: "base", attrs: { href: "/" }, injectTo: "head-prepend" },
    ],
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: "./",
  // compile-time constants: Vite replaces every __HAS_PHOTO__ in the app's code with this
  // value while it builds (and while the dev server serves). true when src/content/photo.*
  // exists (main), false without one (template); read once when Vite starts, so restart
  // `yarn dev` after adding or removing the photo. Its type: src/globals.d.ts
  define: {
    __HAS_PHOTO__: JSON.stringify(findPhoto() !== undefined),
    // the same for the home page's video, made by `yarn video <recording>`
    __HAS_VIDEO__: JSON.stringify(existsSync("public/video.mp4")),
  },
  plugins: [
    devBase(),
    tanstackRouter({ target: "react", autoCodeSplitting: false }),
    react(),
    tailwindcss(),
  ],
});
