import type { Hobby } from "../lib/hobby.ts";

/** Your hobby for the /ind/ page. Kept apart from the page so template and main can differ here. */
export const hobby: Hobby = {
  heading: "Counter-Strike 2",
  text: [
    "Увлекаюсь шутерами, в основном Counter-Strike 2. Пришёл в неё из CS:GO: по большей части это её слегка улучшенная версия, хотя на старте в игре хватало багов.",
    "К CS:GO меня привели одногруппники в техникуме, с которыми у нас были похожие интересы. Играл я тогда нечасто: компьютер её не тянул. Сейчас играю почти каждый день или через день, обычно 2–3 матча, редко 4–5.",
  ],
  masters: [
    {
      name: "Коваль С. В.",
      year: 2019,
      note: "Тоже играл в Counter-Strike (версию 1.6) и тоже начинал в компании друзей.",
      href: "https://masters.donntu.ru/2019/fknt/koval/ind/index.htm",
    },
    {
      name: "Нельга М. О.",
      year: 2019,
      note: "Любит шутеры, играет в свободное время вместе с друзьями.",
      href: "https://masters.donntu.ru/2019/feht/nelga/ind/ind.htm",
    },
    {
      name: "Белой О. И.",
      year: 2013,
      note: "Дорабатывал игрового бота для Warcraft 3; я тоже пишу ботов, только для Telegram.",
      href: "https://masters.donntu.ru/2013/fknt/beloy/ind/index.htm",
    },
    {
      name: "Мошкола А. Я.",
      year: 2009,
      note: "Кроме игр, интересовался операционными системами и веб-разработкой; школьные годы провёл в Макеевке.",
      href: "https://masters.donntu.ru/2009/fvti/moshkola/index.htm",
    },
    {
      name: "Пивненко А. В.",
      year: 2007,
      note: "Компьютерные игры и программирование; до ДонНТУ тоже учился в колледже.",
      href: "https://masters.donntu.ru/2007/fvti/pivnenko/index.htm",
    },
  ],
};
