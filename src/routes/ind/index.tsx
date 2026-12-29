import { createFileRoute } from "@tanstack/react-router";
import { Fill } from "../../components/fill";
import { MasterList } from "../../components/master-list";
import { hobby } from "../../content/hobby";
import { headFor, pages } from "../../content/site";
import type { HobbySection } from "../../lib/hobby";
import { useState, type Dispatch, type SetStateAction } from "react";
import { ImageViewer, type ViewedImage } from "../../components/image-viewer";

export const Route = createFileRoute("/ind/")({
  head: () => headFor("/ind/"),
  component: IndividualPage,
});

/** The author's hobbies and the masters of past years who share them (src/content/hobby.ts). */
function IndividualPage() {
  const [viewed, setViewed] = useState<ViewedImage | null>(null);

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight wrap-break-word sm:text-3xl">
        {pages["/ind/"].label}
      </h1>

      {hobby.sections.map((section) => (
        <HobbyText key={section.heading} section={section} onView={setViewed} />
      ))}

      <section className="mt-16 max-w-3xl">
        <h2 className="text-xl font-semibold">Мои увлечения</h2>
        <p className="mt-4 indent-[1.25cm]">
          <Fill>{hobby.interests}</Fill>
        </p>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-xl font-semibold">
          Похожие увлечения магистров прошлых лет
        </h2>
        <MasterList masters={hobby.masters} />
      </section>

      <ImageViewer image={viewed} onClose={() => setViewed(null)} />
    </>
  );
}

/** One hobby: the heading, its paragraphs, then its colour samples, photos and links, if any. */
function HobbyText({
  section,
  onView,
}: {
  section: HobbySection;
  onView: Dispatch<SetStateAction<ViewedImage | null>>;
}) {
  return (
    <section className="mt-16 max-w-3xl">
      <h2 className="text-xl font-semibold">
        <Fill>{section.heading}</Fill>
      </h2>
      {section.text.map((paragraph) => (
        <p key={paragraph} className="mt-4 indent-[1.25cm]">
          <Fill>{paragraph}</Fill>
        </p>
      ))}

      {section.colors && (
        <ul className="mt-6 grid grid-cols-2 gap-4 text-left text-sm sm:grid-cols-3">
          {section.colors.map((color) => (
            <li key={color.value} className="flex items-center gap-3">
              {/* the colour comes from the data, so it is a style and not a Tailwind class */}
              <span
                className="size-10 shrink-0 rounded-md ring-1 ring-rule"
                style={{ backgroundColor: color.value }}
              />
              <span>
                {color.name}
                <br />
                <code className="text-muted">{color.value}</code>
              </span>
            </li>
          ))}
        </ul>
      )}

      {section.photos?.map((photo) => (
        <figure key={photo.src} className="mt-6">
          <button
            className="block cursor-zoom-in rounded-lg"
            type="button"
            onClick={() => onView(photo)}
          >
            <img
              src={photo.src}
              width={photo.width}
              height={photo.height}
              alt={photo.alt}
              loading="lazy"
              className="h-auto rounded-lg ring-1 ring-rule"
            />
          </button>
          <figcaption className="mt-2 text-sm text-muted">
            {photo.caption}
          </figcaption>
        </figure>
      ))}

      {section.links && (
        <p className="mt-4 text-left text-sm text-muted">
          Подробнее:{" "}
          {section.links.map((link, i) => (
            <span key={link.href}>
              {i > 0 && ", "}
              <a href={link.href} className="text-stamp">
                {link.title}
              </a>
            </span>
          ))}
        </p>
      )}
    </section>
  );
}
