/**
 * Résumé facts for the home page: general information, skills, languages, career plans,
 * contacts. Kept apart from the page so the template branch can hold placeholders here while
 * main keeps the real facts. [[…]] parts render as placeholders (see Fill).
 */
export type Resume = {
  /**
   * «Общая информация»: date and place of birth, average grade, hobbies… one row each.
   * Optional: a résumé without it simply has no such section.
   */
  general?: { label: string; value: string }[];
  /** Grouped skills: a group's name and its items, comma-separated, in one line. */
  skills: { group: string; items: string }[];
  /** Each language with the level, e.g. "B2 (Upper-Intermediate)". */
  languages: { name: string; level: string }[];
  /** One or two sentences. */
  careerPlans: string;
  /** href is optional: a mailto: address, a profile link, or nothing (plain text). */
  contacts: { label: string; value: string; href?: string }[];
};

export const resume: Resume = {
  general: [
    { label: "Дата рождения", value: "[[ДД.ММ.ГГГГ]]" },
    { label: "Место рождения", value: "[[город, область]]" },
    { label: "Средний балл", value: "[[5,0]]" },
    { label: "Увлечения", value: "[[чем занимаетесь в свободное время]]" },
  ],
  skills: [{ group: "[[Группа навыков]]", items: "[[навык, навык, навык]]" }],
  languages: [
    { name: "Русский", level: "[[уровень]]" },
    { name: "Английский", level: "[[уровень]]" },
  ],
  careerPlans:
    "[[Кем хотите работать после магистратуры — одно-два предложения]]",
  contacts: [{ label: "Эл. почта", value: "[[адрес]]" }],
};
