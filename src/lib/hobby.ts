import type { Master } from "./master.ts";

/** One hobby on the /ind/ page: a heading, the text, and what goes under it. */
export type HobbySection = {
  heading: string;
  /** One string per paragraph. */
  text: string[];
  /** Photos under the text; the files are in public/hobby/ (WebP, about 700 px wide). */
  photos?: {
    /** From the site root: "./hobby/keyboard.webp" */
    src: string;
    /** The file's own size in px: the browser reserves the space before it loads. */
    width: number;
    height: number;
    /** What the photo shows, for those who can't see it. */
    alt: string;
    caption: string;
  }[];
  /** A row of colour samples under the text: the colour's job and its value, "#062625". */
  colors?: { name: string; value: string }[];
  /** «Подробнее»: the sites of what the text mentions. */
  links?: { title: string; href: string }[];
};

/** The /ind/ page: src/content/hobby.ts fills it in. */
export type Hobby = {
  sections: HobbySection[];
  /** «Мои увлечения»: all of them in one sentence. */
  interests: string;
  /** Masters of past years with a similar hobby; the оценочный лист asks for five. */
  masters: Master[];
};
