import type { LibraryEntry } from "./library";

/**
 * The student's own articles and talks, listed first on /library/. A file of its own,
 * apart from library.ts, so template and main can each change one list without the
 * other conflicting.
 */
export const publications: (LibraryEntry & { annotation?: string })[] = [
  {
    authors: "[[Фамилия И. О., соавторы]]",
    title: "[[Название статьи]]",
    source: "[[Сборник или журнал, город, год]]",
    annotation: "[[Аннотация — два-три предложения]]",
  },
];
