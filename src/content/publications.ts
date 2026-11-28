import type { LibraryEntry } from "./library";

/**
 * The student's own articles and talks, listed first on /library/. A file of its own,
 * apart from library.ts, so template and main can each change one list without the
 * other conflicting.
 */
export const publications: (LibraryEntry & { annotation?: string })[] = [
  {
    authors: "Скиндер И. П., Харитонов Ю. Е.",
    title: "Сравнительный анализ graphql-tools и Pothos с плагинами Prisma и Relay при использовании GraphQL Yoga и Relay Modern",
    source: "Бизнес-инжиниринг сложных систем: модели, технологии, инновации: сборник материалов X Международной научно-практической конференции, Донецк, 19–20 ноября 2025 года. — Донецк: ДонНТУ, 2025",
    annotation: "В работе выполнен сравнительный анализ двух подходов к построению GraphQL-сервера на GraphQL Yoga 4 для приложений с клиентом Relay Modern: традиционный schema-first с библиотекой @graphql-tools и современный code-first с Pothos в связке с плагинами @pothos/plugin-prisma и @pothos/plugin-relay. На основе открытых воспроизводимых бенчмарков 2025 года (Tomek Dev) и метрик реальных проектов показано, что Pothos практически не уступает graphql-tools по производительности (деградация менее 2 %), но значительно превосходит по типобезопасности, объёму кода, скорости разработки и устранению технического долга.",
  },
];
