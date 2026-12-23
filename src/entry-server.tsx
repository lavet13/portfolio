import { renderToString } from "react-dom/server";
import { makeRouter } from "./router";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { works } from "./content/works";

export const SENTINEL = "/__BASE__"; // fake basepath: every internal href comes out as /__BASE__/... so the prerender step can find and rewrite them exactly

export async function render(path: string) {
  const router = makeRouter({
    basepath: SENTINEL,
    history: createMemoryHistory({ initialEntries: [SENTINEL + path] }), // in-memory URL; Node has no window.location
    isServer: true,
  });
  await router.load(); // resolve matches + lazy chunks before rendering
  return renderToString(<RouterProvider router={router} />);
}

/** Every page to prerender ("/", "/bio", ..., "/library/<slug>/" per work).
 * A fresh router, because only its route index is needed.
 */
export function paths() {
  // a route with a $param ("/library/$slug") is a pattern, not a page: each work is one
  const fixed = Object.keys(makeRouter().routesByPath).filter(
    (p) => !p.includes("$"),
  );
  return [...fixed, ...works.map((w) => `/library/${w.slug}/`)];
}
