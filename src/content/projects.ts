/** Your projects for the /ind/ page. Kept apart from the page so template and main can differ here. */
export type Project = {
  name: string;
  status: string;
  what: string;
  stack: string;
  href?: string;
};

export const projects: Project[] = [
  {
    name: "Информационная система «Нашей Почты» (donbass-post)",
    status: "в продакшене",
    what: "Основной проект: Telegram-бот, веб-приложение и REST API службы доставки на Node.js — заявки на забор и доставку, отслеживание грузов, уведомления менеджерам с ролевым доступом. В эту систему поэтапно переносятся функции старого сайта на PHP: веб-формы заказа уже работают через REST API, поиск и отслеживание грузов перенесены. Этот перенос — практическая часть магистерской работы.",
    stack:
      "TypeScript, Node.js, grammY, Prisma, MySQL, Zod, React, TanStack Router, Docker, nginx",
  },
  {
    name: "Этот сайт",
    status: "открытый код",
    what: "Каждая страница заранее собрана в статический HTML: поисковики и браузер без JavaScript получают готовый текст, а React делает переходы мгновенными.",
    stack: "Vite, React, TanStack Router, Tailwind CSS, View Transitions API",
  },
];
