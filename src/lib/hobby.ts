import type { Master } from "./master.ts";

/** The hobby part of the /ind/ page: src/content/hobby.ts fills it in. */
export type Hobby = {
  heading: string;
  /** One string per paragraph. */
  text: string[];
  /** «Мои увлечения»: all of them in one sentence. */
  interests: string;
  /** Masters of past years with a similar hobby; the оценочный лист asks for five. */
  masters: Master[];
};
