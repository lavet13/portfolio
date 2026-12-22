/** Links for the /links/ page, in groups. Kept apart from the page so template and main can differ here. */
export type LinkGroup = {
  heading: string;
  links: { title: string; href: string; note: string }[];
};

export const linkGroups: LinkGroup[] = [
  {
    heading: "Магистерские работы ДонНТУ по схожей тематике",
    links: [
      {
        title:
          "Семенюта Е. В. Разработка компьютерной системы оптимального планирования маршрутов и мониторинга грузовых перевозок (2011)",
        href: "https://masters.donntu.ru/2011/fknt/semenuta/diss/index.htm",
        note: "Грузоперевозки: планирование маршрутов и мониторинг — та же предметная область, что и у службы доставки.",
      },
      {
        title:
          "Дядык Л. С. Модели и алгоритмы управления транспортным обеспечением предприятия (2012)",
        href: "https://masters.donntu.ru/2012/iii/dyadyk/diss/index.htm",
        note: "Управление транспортом предприятия.",
      },
      {
        title:
          "Малёваный Е. Ф. Разработка высоконагруженных Интернет-сервисов (2012)",
        href: "https://masters.donntu.ru/2012/fknt/maljovanyi/diss/index.htm",
        note: "Техническая сторона веб-сервисов под нагрузкой.",
      },
      {
        title:
          "Грищенко О. С. Усовершенствование алгоритмов аутентификации и исследование его эффективности при использовании в распределенных системах (2018)",
        href: "https://masters.donntu.ru/2018/fknt/grishchenco/diss/index.htm",
        note: "Аутентификация в распределённых системах; второй фактор — одноразовый код на электронную почту.",
      },
      {
        title:
          "Афанасьева А. А. Повышение эффективности протоколов аутентификации в клиент-серверных приложениях (2023)",
        href: "https://masters.donntu.ru/2023/fisp/afanaseva/diss/index.htm",
        note: "Протоколы аутентификации (Kerberos, SAML, OpenID Connect) в клиент-серверных приложениях.",
      },
    ],
  },
];
