import { createFileRoute, Link } from "@tanstack/react-router";
import { Fill } from "../../components/fill";
import { OriginalLink } from "../../components/original-link";
import { headFor, pages } from "../../content/site";
import { libraryEntries, type LibraryEntry } from "../../content/library";
import { works } from "../../content/works";
import type { Work } from "../../lib/work";

export const Route = createFileRoute("/library/")({
  head: () => headFor("/library/"),
  component: LibraryPage,
});

function LibraryPage() {
  const topic = works.filter((w) => w.kind === "topic");
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">
        {pages["/library/"].label}
      </h1>
      <section className="mt-12">
        <h2 className="text-xl font-semibold">
          Собственные научные публикации и доклады
        </h2>
        <WorkList works={works.filter((w) => w.kind === "article")} />
      </section>
      <section className="mt-16">
        <h2 className="text-xl font-semibold">Отчёты о практике и НИР</h2>
        <WorkList works={works.filter((w) => w.kind === "report")} />
      </section>
      <section className="mt-16">
        <h2 className="text-xl font-semibold">
          Научные публикации руководителя
        </h2>
        <WorkList works={works.filter((w) => w.kind === "supervisor")} />
      </section>
      <section className="mt-16">
        <h2 className="text-xl font-semibold">Публикации по теме ВКР</h2>
        {/* those with a full-text copy here first, then the ones still only described */}
        {topic.length > 0 && <WorkList works={topic} />}
        {libraryEntries.length > 0 && <EntryList entries={libraryEntries} />}
      </section>
      <section className="mt-16">
        <h2 className="text-xl font-semibold">Переводы научных статей</h2>
        <WorkList works={works.filter((w) => w.kind === "translation")} />
      </section>
    </>
  );
}

/**
 * The student's own works: the title opens the full text on /library/<slug>/. With none yet
 * (the template), one placeholder line says what goes here.
 */
function WorkList({ works }: { works: Work[] }) {
  if (works.length === 0) {
    return (
      <EntryList
        entries={[
          {
            authors: "[[Фамилия И. О., соавторы]]",
            title: "[[Название — добавьте работу в src/content/works.ts]]",
            source: "[[Сборник или журнал, город, год, страницы]]",
          },
        ]}
      />
    );
  }
  return (
    <ol className="mt-6 max-w-3xl list-decimal space-y-6 pl-6 marker:font-mono marker:text-sm marker:text-muted">
      {works.map((w) => (
        // id: the "← Научные труды" link of a work's page comes back to this item
        <li key={w.slug} id={w.slug} className="scroll-mt-10 pl-2">
          <p>
            {w.authors}{" "}
            <Link
              to="/library/$slug/"
              params={{ slug: w.slug }}
              preload="viewport" // on screen: load the text before the click
              preloadDelay={200} // ms; a title that only flies past while scrolling isn't loaded
              className="text-stamp"
            >
              {w.title}
            </Link>
          </p>
          <p className="mt-1 text-sm text-muted">{w.source}</p>
          {w.note && <p className="text-sm text-muted">{w.note}</p>}
          <OriginalLink work={w} />
          {w.annotation && (
            <p className="mt-2 text-sm">
              <strong className="font-semibold">Аннотация:</strong>{" "}
              {w.annotation}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

/** A numbered bibliography: authors, title (a link when there is one), source, and an annotation when given. */
function EntryList({
  entries,
}: {
  entries: (LibraryEntry & { annotation?: string })[];
}) {
  return (
    <ol className="mt-6 max-w-3xl list-decimal space-y-6 pl-6 marker:font-mono marker:text-sm marker:text-muted">
      {entries.map((e, i) => (
        <li key={i} className="pl-2">
          <p>
            <Fill>{e.authors}</Fill>{" "}
            {e.href ? (
              <a href={e.href} className="text-stamp">
                <Fill>{e.title}</Fill>
              </a>
            ) : (
              <Fill>{e.title}</Fill>
            )}
          </p>
          <p className="mt-1 text-sm text-muted">
            <Fill>{e.source}</Fill>
          </p>
          {e.annotation && (
            <p className="mt-2 text-sm">
              <strong className="font-semibold">Аннотация:</strong>{" "}
              <Fill>{e.annotation}</Fill>
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
