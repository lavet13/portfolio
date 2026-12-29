import type { Hobby } from "../lib/hobby.ts";

/** Your hobby for the /ind/ page. Kept apart from the page so template and main can differ here. */
export const hobby: Hobby = {
  heading: "[[Моё увлечение]]",
  text: ["[[Чем увлекаетесь, с чего началось и что это даёт — 1–2 абзаца]]"],
  interests: "[[Все увлечения через запятую]]",
  masters: [
    {
      name: "[[Фамилия И. О.]]",
      year: 2024,
      note: "[[Что общего — одной фразой]]",
      href: "https://masters.donntu.ru/",
    },
  ],
};
