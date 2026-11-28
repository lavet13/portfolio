import { createFileRoute } from "@tanstack/react-router";
import { Fill } from "../../components/fill";
import { headFor, pages } from "../../content/site";
import { libraryEntries, type LibraryEntry } from "../../content/library";
import { publications } from "../../content/publications";

export const Route = createFileRoute("/library/")({
  head: () => headFor("/library/"),
  component: LibraryPage,
});

function LibraryPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">
        {pages["/library/"].label}
      </h1>
      <section className="mt-12">
        <h2 className="text-xl font-semibold">Собственные публикации</h2>
        <EntryList entries={publications} />
      </section>
      <section className="mt-16">
        <h2 className="text-xl font-semibold">Статьи по теме работы</h2>
        <EntryList entries={libraryEntries} />
      </section>
    </>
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
          {/* …the two <p> exactly as today… */}
          {e.annotation && (
            <p className="mt-2 text-sm">
              <Fill>{e.annotation}</Fill>
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
