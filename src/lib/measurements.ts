/**
 * What scripts/measure.ts measures in the built site (dist/), and the rows that compare it with
 * the оценочный лист of the masters portal. Shared by the script, which writes the numbers into
 * dist/measurements.json and into the prerendered /ind/ page, and by the page itself.
 * Plain data and functions only: Node runs the script with this file as is (no bundler).
 */
export type Measurements = {
  /** When the build ran, ISO 8601 */
  builtAt: string;
  /** Everything in dist/, in KB */
  totalKB: number;
  /** Each photo file in KB, or null when the site has no photo */
  photoKB: {
    "360x480": number | null;
    "180x240": number | null;
    "90x120": number | null;
  };
  /** The video in KB, or null while there is none */
  videoKB: number | null;
  /** Characters of the реферат text without spaces, the source list excluded */
  referatChars: number;
  /** Entries in the реферат's source list */
  referatSources: number;
};

/** One row of the table: a parameter, its limit for the top mark, the measured value. */
export type MeasuredRow = {
  /** Also the data-measure attribute the script fills in the prerendered page */
  key: string;
  label: string;
  limit: string;
  value: (m: Measurements) => string;
  /** Whether the value meets the limit */
  ok: (m: Measurements) => boolean;
};

const kb = (n: number | null) =>
  n === null ? "нет" : `${n.toFixed(1).replace(".", ",")} КБ`;
const count = (n: number) => n.toLocaleString("ru-RU");

/** Limits from the оценочный лист; for the реферат, the numbers for the mark 5. */
export const measuredRows: MeasuredRow[] = [
  {
    key: "total",
    label: "Общий объём сайта",
    limit: "до 3500 КБ",
    value: (m) => kb(m.totalKB),
    ok: (m) => m.totalKB <= 3500,
  },
  ...(["360x480", "180x240", "90x120"] as const).map((size, i) => {
    const max = [50, 10, 5][i];
    return {
      key: `photo-${size}`,
      label: `Фото ${size.replace("x", "×")}`,
      limit: `до ${max} КБ`,
      value: (m: Measurements) => kb(m.photoKB[size]),
      ok: (m: Measurements) => {
        const v = m.photoKB[size];
        return v !== null && v <= max;
      },
    };
  }),
  {
    key: "video",
    label: "Видео",
    limit: "до 1500 КБ",
    value: (m) => kb(m.videoKB),
    ok: (m) => m.videoKB !== null && m.videoKB <= 1500,
  },
  {
    key: "referat-chars",
    label: "Текст реферата, знаков без пробелов",
    limit: "от 12 000",
    value: (m) => count(m.referatChars),
    ok: (m) => m.referatChars >= 12000,
  },
  {
    key: "referat-sources",
    label: "Источников в реферате",
    limit: "от 25",
    value: (m) => count(m.referatSources),
    ok: (m) => m.referatSources >= 25,
  },
];

/** "в норме" or "не в норме", the status column's text. */
export const status = (ok: boolean) => (ok ? "в норме" : "не в норме");

/** The build's date and time as the page shows them, e.g. "23.12.2026, 14:05 МСК". */
export const builtOn = (m: Measurements) =>
  `${new Date(m.builtAt).toLocaleString("ru-RU", {
    dateStyle: "short",
    timeStyle: "short", // hours and minutes, no seconds
    timeZone: "Europe/Moscow", // the build server's own clock is in UTC
  })} МСК`;
