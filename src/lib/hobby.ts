/** The hobby part of the /ind/ page: src/content/hobby.ts fills it in. */
export type Hobby = {
  heading: string;
  /** One string per paragraph. */
  text: string[];
  /** Masters of past years with a similar hobby; the оценочный лист asks for five. */
  masters: {
    name: string;
    year: number;
    /** What the hobbies have in common, in one phrase. */
    note: string;
    /** Their page on the masters portal. */
    href: string;
  }[];
};
