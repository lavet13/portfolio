import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { person } from "../../../content/site";
import { works } from "../../../content/works";
import type { Work } from "../../../lib/work";
import {
  ImageViewer,
  type ViewedImage,
} from "../../../components/image-viewer";
import { OriginalLink } from "../../../components/original-link";
import { imageFromClick } from "../../../lib/image-from-click";
import { useSectionLinks } from "../../../lib/section-links";
import { useState } from "react";

export const Route = createFileRoute("/library/$slug/")({
  loader: async ({ params }) => {
    const work = works.find((w) => w.slug === params.slug);
    if (!work) throw notFound(); // an unknown slug: the site's 404 page
    return { work, html: await loadText(work.slug) };
  },
  // A text never changes while the site is open, so a loaded one is never stale: the router
  // reuses it instead of running the loader (and its fetch) on every visit. The default is 0.
  staleTime: Infinity,
  preloadStaleTime: Infinity, // the same for a text loaded by a link's preload
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { work } = loaderData;
    const title = `${work.title} — ${person.firstName} ${person.lastName}`;
    const description =
      work.annotation ?? `${work.authors}. ${work.title}. ${work.source}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:locale", content: "ru_RU" },
      ],
    };
  },
  component: WorkPage,
});

/**
 * The work's text (HTML converted by scripts/works.ts), from wherever it is cheapest to get.
 * The texts are NOT bundled into the site's JavaScript: each is already in its own prerendered
 * page, and the site's size limit (3500 KB) can't afford every text twice.
 */
async function loadText(slug: string): Promise<string> {
  // Prerender (Node) and the dev server: the generated file. In the browser build both flags
  // are false, so this branch, the glob with it, is dropped from the bundle.
  if (import.meta.env.SSR || import.meta.env.DEV) {
    const files = import.meta.glob<string>("../../../content/works/*.html", {
      query: "?raw",
      import: "default",
    });
    const load = files[`../../../content/works/${slug}.html`];
    return load ? await load() : "";
  }
  // The page opened directly (a shared link, F5): main.tsx runs router.load() (this loader) before React
  // replaces the prerendered page, so the text is still in it.
  const inPage = document.querySelector(`[data-work="${slug}"]`);
  if (inPage) return inPage.innerHTML;
  // Reached by a click from another page: take the text from this work's own page.
  // The links on /library/ preload it, so it is usually here before the click.
  const response = await fetch(`./library/${slug}/`);
  const page = new DOMParser().parseFromString(
    await response.text(),
    "text/html",
  );
  return page.querySelector(`[data-work="${slug}"]`)?.innerHTML ?? "";
}

function WorkPage() {
  const { work, html } = Route.useLoaderData();
  const [viewed, setViewed] = useState<ViewedImage | null>(null);
  const followLink = useSectionLinks(); // the headings, "[3]" and its source
  return (
    <>
      <Link
        to="/library/"
        hash={work.slug} // back to this work in the list, not to the top of the page
        className="text-sm text-muted hover:text-stamp"
      >
        ← Научные труды
      </Link>
      <h1 className="mt-6 max-w-3xl text-2xl font-bold tracking-tight hyphens-auto wrap-break-word sm:text-3xl">
        {work.title}
      </h1>
      <WorkFacts work={work} />
      {/* a click on any image opens it full screen (delegated: the text is plain HTML) */}
      <article
        className="prose-ru doc mt-10"
        data-work={work.slug}
        onClick={(e) => {
          const image = imageFromClick(e.target);
          if (image) setViewed(image);
          else followLink(e);
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <ImageViewer image={viewed} onClose={() => setViewed(null)} />
    </>
  );
}

/** Authors and the source description under the title. */
function WorkFacts({ work }: { work: Work }) {
  return (
    <div className="mt-4 max-w-3xl space-y-1 text-sm text-muted">
      <p>{work.authors}</p>
      <p>{work.source}</p>
      {work.note && <p>{work.note}</p>}
      <OriginalLink work={work} />
    </div>
  );
}
