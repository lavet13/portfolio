/**
 * Résumé facts for /bio/: skills, languages, career plans, contacts. Kept apart from the
 * page so the template branch can hold placeholders here while main keeps the real facts.
 * [[…]] parts render as placeholders (see Fill).
 */
export type Resume = {
  /** Grouped skills: a group's name and its items, comma-separated, in one line. */
  skills: { group: string; items: string }[];
  /** Each language with the level, e.g. "B2 (Upper-Intermediate)". */
  languages: { name: string; level: string }[];
  /** One or two sentences. */
  careerPlans: string;
  /** href is optional: a mailto: address, or nothing (plain text). */
  contacts: { label: string; value: string; href?: string }[];
};

export const resume: Resume = {
  skills: [
    { group: "Языки", items: "TypeScript, JavaScript, SQL, HTML, CSS" },
    {
      group: "Серверная разработка",
      items:
        "Node.js, REST API, GraphQL (GraphQL Yoga, Pothos), Prisma, Zod, grammY",
    },
    {
      group: "Клиентская разработка",
      items: "React, TanStack Router, Tailwind CSS, Vite",
    },
    { group: "Базы данных", items: "MySQL" },
    { group: "Инфраструктура", items: "Docker, nginx, Linux, Git" },
  ],
  languages: [
    { name: "Русский", level: "родной" },
    {
      name: "Английский",
      level: "B2 (Upper-Intermediate), свободно читаю техническую документацию",
    },
  ],
  careerPlans:
    "Довести перенос информационной системы «Нашей Почты» на REST API до конца и развиваться как backend-разработчик: проектирование API, данные, надёжность сервисов.",
  contacts: [
    {
      label: "Эл. почта",
      value: "lavet13@mail.ru",
      href: "mailto:lavet13@mail.ru",
    },
  ],
};
