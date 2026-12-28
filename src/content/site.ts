import { about } from "./about";
/**
 * Everything the site says about you, in one place. Routes, <head> tags, the
 * nav rail and the sitemap all read from here, so a fact is edited once.
 *
 * Anything wrapped in [[double brackets]] is a placeholder I couldn't know.
 * The prerender step prints a warning for every page that still contains one.
 */

export const person = {
  firstName: "Иван",
  lastName: "Скиндер",
  patronymic: "Павлович",
  group: "БИм-25",
  university: "Донецкий национальный технический университет",
  universityShort: "ДонНТУ",
  faculty: "Факультет информационных систем и технологий",
  department: "Кафедра экономической кибернетики",
  specialty: "Бизнес-информатика",
  specialtyCode: "38.04.05",
  profile: "ИТ-инновации в бизнесе",
  supervisor: "доц. каф. ЭК, к. т. н., Харитонов Юрий Евгеньевич",
  thesis:
    "Модернизация информационной системы службы доставки путём поэтапной миграции на REST API",
  github: "https://github.com/lavet13",
};

/**
 * The home page's video in full quality. It lives in this repository (media/, which the build
 * doesn't copy to dist/) and plays straight from GitHub, so the site itself stays under the
 * оценочный лист's 3500 KB. When GitHub can't be reached, the page plays the small copy that
 * is part of the site: public/video.mp4.
 */
export const fullVideoUrl =
  "https://raw.githubusercontent.com/lavet13/portfolio/main/media/video.mp4";

export const fullName = `${person.lastName} ${person.firstName} ${person.patronymic}`;
const shortName = `${person.firstName} ${person.lastName}`;

/** One entry per page. `endpoint` is what the nav rail shows; `label` is the human name. */
export const pages = {
  "/": {
    endpoint: "/",
    label: "Резюме",
    title: `${shortName} — магистр ${person.universityShort}`,
    description: `Магистр ${person.universityShort}, группа ${person.group}. ${about.thesisSummary} Резюме, реферат, библиотека и проекты.`,
  },
  "/bio/": {
    endpoint: "/bio/",
    label: "Биография",
    title: `Биография — ${shortName}`,
    description: `Образование и опыт работы: школа, университет, магистратура ${person.universityShort} (группа ${person.group}).`,
  },
  "/diss/": {
    endpoint: "/diss/",
    label: "Реферат",
    title: `Реферат магистерской работы — ${shortName}`,
    description: `Реферат по теме «${person.thesis}»: актуальность, цель и задачи, обзор исследований, планируемые результаты.`,
  },
  "/library/": {
    endpoint: "/library/",
    label: "Библиотека",
    title: `Библиотека — ${shortName}`,
    description:
      "Статьи по теме магистерской работы: модернизация унаследованных систем и поэтапная миграция.",
  },
  "/links/": {
    endpoint: "/links/",
    label: "Ссылки",
    title: `Ссылки — ${shortName}`,
    description:
      "Спецификации, документация и ресурсы по теме REST API и HTTP.",
  },
  "/ind/": {
    endpoint: "/ind/",
    label: "Проекты",
    title: `Проекты — ${shortName}`,
    description: about.projectsDescription,
  },
} as const;

export type PagePath = keyof typeof pages;

/** The pages top to bottom, as the nav lists them. Page transitions read it too (router.ts). */
export const pageOrder: PagePath[] = [
  "/",
  "/bio/",
  "/diss/",
  "/library/",
  "/links/",
  "/ind/",
];

/** The `head` option for a route: title + description + Open Graph copies for link previews. */
export function headFor(path: PagePath) {
  const { title, description } = pages[path];
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: path === "/" ? "profile" : "article" },
      { property: "og:locale", content: "ru_RU" },
    ],
  };
}
