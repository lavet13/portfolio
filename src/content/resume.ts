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
    { label: "Дата рождения", value: "16.12.2000" },
    { label: "Место рождения", value: "г. Макеевка, Донецкая область" },
    { label: "Средний балл", value: "5,0" },
    {
      label: "Учебные дисциплины",
      value:
        "Интернет-технологии и интеллектуальные системы; история и философия науки; модели системной динамики; инструменты бизнес-анализа; архитектура предприятия (продвинутый уровень); проектно-технологическая практика",
    },
    {
      label: "Увлечения",
      value:
        "Настройка Linux и рабочего окружения под себя (sway, Neovim); свои VPN-серверы для себя и друзей; сборка механической клавиатуры; восстановление старых ноутбуков под Linux; компьютерные игры (Counter-Strike 2)",
    },
  ],
  skills: [
    { group: "Языки", items: "TypeScript, JavaScript, SQL, HTML, CSS" },
    {
      group: "Серверная разработка",
      items:
        "Node.js, REST API, GraphQL (GraphQL Yoga, Pothos), Prisma, Zod, grammY",
    },
    {
      group: "Клиентская разработка",
      items: "React, TanStack Router, Radix UI, Tailwind CSS, Vite",
    },
    { group: "Базы данных", items: "MySQL, PostgreSQL" },
    {
      group: "Инфраструктура",
      items: "Docker, nginx, Linux, Git, CI/CD (GitHub Actions)",
    },
    {
      group: "Надпрофессиональные навыки",
      items:
        "Самостоятельное освоение технологий на реальных задачах; доведение задачи от запроса до продакшена в одиночку; написание технической документации",
    },
  ],
  languages: [
    { name: "Русский", level: "родной" },
    {
      name: "Английский",
      level: "B2 (Upper-Intermediate), свободно читаю техническую документацию",
    },
  ],
  careerPlans:
    "Довести перенос информационной системы «Нашей Почты» на REST API до конца: авторизация, личный кабинет клиента и панель администратора для менеджеров. Дальше — развиваться как backend-разработчик: проектирование API, работа с данными, надёжность и масштабируемость сервисов, автоматизация сборки и развёртывания.",
  contacts: [
    {
      label: "Эл. почта",
      value: "lavet13@mail.ru",
      href: "mailto:lavet13@mail.ru",
    },
    {
      label: "Telegram",
      value: "t.me/skinderlul",
      href: "https://t.me/skinderlul",
    },
    {
      label: "GitHub",
      value: "github.com/lavet13",
      href: "https://github.com/lavet13",
    },
  ],
};
