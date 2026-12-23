/**
 * The student's own works on /library/: articles and practice reports, each with a full-text
 * page at /library/<slug>/ converted from a .docx in src/content/works/ (scripts/works.ts).
 * No imports here: Node reads this file as it is when it converts the works.
 */
export type Work = {
  /** The page's address: /library/<slug>/. Latin letters, digits and "-" */
  slug: string;
  /** Articles are listed under «Собственные публикации», reports under «Отчёты» */
  kind: "article" | "report";
  authors: string;
  title: string;
  /** Where it was published or submitted, described per ГОСТ */
  source: string;
  annotation?: string;
  /** The .docx in src/content/works/ */
  docx: string;
  /**
   * Where the page's text starts: the whole text of a heading or paragraph, e.g. "ВВЕДЕНИЕ"
   * or "Аннотация:". Without it, the first heading. See scripts/docx.ts.
   */
  from?: string;
};

export const works: Work[] = [];
