import { elibraryUrl, originalUrl, type Work } from "../lib/work";

/**
 * «Оригинал: elibrary.ru», linked; nothing for a work that was never published. A report's
 * original is its Word file, and under it goes the article published on the same topic.
 */
export function OriginalLink({ work }: { work: Work }) {
  const url = originalUrl(work);
  if (!url) return null;
  return (
    <>
      <p className="text-sm text-muted">
        Оригинал:{" "}
        <a href={url} className="text-stamp">
          {url.endsWith(".docx")
            ? "отчёт в Word (.docx)"
            : new URL(url).hostname.replace(/^www\./, "")}
        </a>
      </p>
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
