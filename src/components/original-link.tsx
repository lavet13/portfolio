import { elibraryUrl, originalUrl, type Work } from "../lib/work";

/**
 * «Оригинал: elibrary.ru», linked; nothing for a work that was never published. A report has
 * no original on the web, but it can link to the article published on the same topic.
 */
export function OriginalLink({ work }: { work: Work }) {
  const url = originalUrl(work);
  return (
    <>
      {url && (
        <p className="text-sm text-muted">
          Оригинал:{" "}
          <a href={url} className="text-stamp">
            {new URL(url).hostname.replace(/^www\./, "")}
          </a>
        </p>
      )}
      {work.articleEdn && (
        <p className="text-sm text-muted">
          Статья по теме отчёта:{" "}
          <a href={elibraryUrl(work.articleEdn)} className="text-stamp">
            elibrary.ru
          </a>
        </p>
      )}
    </>
  );
}
