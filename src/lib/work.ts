/**
 * One work on /library/ with a full-text page at /library/<slug>/, converted from a .docx in
 * src/content/works/ (scripts/works.ts). The list itself is src/content/works.ts; the type
 * lives here, on the template, so changing it never needs a change to each student's list.
 */
export type Work = {
  /** The page's address: /library/<slug>/. Latin letters, digits and "-" */
  slug: string;
  /**
   * Where /library/ lists it: «Собственные публикации» (article), «Отчёты о практике и НИР»
   * (report), «Публикации научного руководителя» (supervisor), «Статьи по теме работы»
   * (topic: an article by other authors, hosted as a full-text copy), «Переводы статей»
   * (translation: a Russian translation of an English article)
   */
  kind: "article" | "report" | "supervisor" | "topic" | "translation";
  authors: string;
  title: string;
  /** Where it was published or submitted, described per ГОСТ (a translation: the original's) */
  source: string;
  /**
   * The original on the publisher's site. Not needed when `source` has an EDN code
   * ("… — EDN RZYZBG."): the eLIBRARY address is made from it, see originalUrl below.
   */
  href?: string;
  /** A report: the EDN code of an article published on the same topic, e.g. "EJXEYG" */
  articleEdn?: string;
  /** One more line under the source, e.g. «Перевод с английского: Фамилия И. О.» */
  note?: string;
  annotation?: string;
  /** The .docx in src/content/works/ */
  docx: string;
  /**
   * Where the page's text starts: the whole text of a heading or paragraph, e.g. "ВВЕДЕНИЕ"
   * or "Аннотация:", to leave out a title page. Without it, the text starts at the
   * document's beginning. See scripts/docx.ts.
   */
  from?: string;
};

/**
 * The address of the original: the work's own `href`, or its eLIBRARY record, whose address
 * is the EDN code itself: "EDN RZYZBG" -> https://elibrary.ru/rzyzbg.
 * undefined for a work with neither (a report, an unpublished article).
 */
export function originalUrl(work: Work): string | undefined {
  if (work.href) return work.href;
  const edn = work.source.match(/EDN ([A-Z]{6})/)?.[1];
  return edn && elibraryUrl(edn);
}

/** The eLIBRARY record of an EDN code: "EJXEYG" -> https://elibrary.ru/ejxeyg */
export function elibraryUrl(edn: string): string {
  return `https://elibrary.ru/${edn.toLowerCase()}`;
}
