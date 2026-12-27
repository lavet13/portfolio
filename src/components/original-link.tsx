import { originalUrl, type Work } from "../lib/work";

/** «Оригинал: elibrary.ru», linked; nothing for a work that was never published. */
export function OriginalLink({ work }: { work: Work }) {
  const url = originalUrl(work);
  if (!url) return null;
  return (
    <p className="text-sm text-muted">
      Оригинал:{" "}
      <a href={url} className="text-stamp">
        {new URL(url).hostname.replace(/^www\./, "")}
      </a>
    </p>
  );
}
