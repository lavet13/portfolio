import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  builtOn,
  measuredRows,
  status,
  type Measurements,
} from "../src/lib/measurements.ts";

/**
 * Measures the built site against the оценочный лист (sizes of the site, photos and video;
 * the реферат's characters and sources) and publishes the numbers:
 *   - dist/measurements.json, which the /ind/ page fetches after a client-side navigation;
 *   - the prerendered dist/ind/index.html: the table's cells filled in (readable without JS)
 *     and window.__MEASUREMENTS__ set, so the page shows the numbers on its first render.
 * Runs after prerender.mjs, when dist/ is complete.
 *
 * Usage: node scripts/measure.ts
 */
const DIST = "dist";
const REFERAT = "src/content/referat.html"; // written by yarn diss; absent on the template

/** Total size of every file under dir, in bytes. */
async function bytesIn(dir: string): Promise<number> {
  let total = 0;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    total += entry.isDirectory()
      ? await bytesIn(path)
      : (await stat(path)).size;
  }
  return total;
}

/** Every file under dir whose name matches. */
async function filesIn(dir: string, match: RegExp): Promise<string[]> {
  const found: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await filesIn(path, match)));
    else if (match.test(entry.name)) found.push(path);
  }
  return found;
}

/** A file's size in KB, or null when it doesn't exist. */
async function kbOf(path: string): Promise<number | null> {
  return existsSync(path) ? (await stat(path)).size / 1024 : null;
}

/** The реферат's characters without spaces (source list excluded) and its number of sources. */
async function referatCounts(): Promise<{ chars: number; sources: number }> {
  if (!existsSync(REFERAT)) return { chars: 0, sources: 0 };
  const html = await readFile(REFERAT, "utf8");
  const start = html.indexOf('<ol class="sources">');
  const body = start === -1 ? html : html.slice(0, start);
  const sourceList = start === -1 ? "" : html.slice(start);
  const text = body
    .replace(/<[^>]*>/g, "") // tags
    .replace(/&[a-z]+;|&#\d+;/g, "x") // an entity (&nbsp;, &laquo;…) is one character
    .replace(/\s/g, ""); // \s includes the non-breaking space
  return {
    chars: text.length,
    sources: (sourceList.match(/<li[\s>]/g) ?? []).length,
  };
}

const videos = await filesIn(DIST, /\.(mp4|webm)$/i);
const referat = await referatCounts();

// measurements.json first, so the total includes it
const measurements: Measurements = {
  builtAt: new Date().toISOString(),
  totalKB: 0,
  photoKB: {
    "360x480": await kbOf(join(DIST, "photo_360x480.jpg")),
    "180x240": await kbOf(join(DIST, "photo_180x240.jpg")),
    "90x120": await kbOf(join(DIST, "photo_90x120.jpg")),
  },
  videoKB: videos.length
    ? (await Promise.all(videos.map((v) => stat(v)))).reduce(
        (sum, s) => sum + s.size,
        0,
      ) / 1024
    : null,
  referatChars: referat.chars,
  referatSources: referat.sources,
};
await writeFile(join(DIST, "measurements.json"), JSON.stringify(measurements));
measurements.totalKB = (await bytesIn(DIST)) / 1024;
await writeFile(join(DIST, "measurements.json"), JSON.stringify(measurements));

// the prerendered /ind/ page: fill the cells the component rendered as "—"
const page = join(DIST, "ind", "index.html");
let html = await readFile(page, "utf8");
const cells: [string, string][] = [["built-on", builtOn(measurements)]];
for (const row of measuredRows) {
  cells.push(
    [row.key, row.value(measurements)],
    [`${row.key}-ok`, status(row.ok(measurements))],
  );
}
for (const [attr, text] of cells) {
  // <td data-measure="total">—</td> → <td data-measure="total">948,0 КБ</td>
  html = html.replace(
    new RegExp(`(data-measure="${attr}"[^>]*>)[^<]*`),
    (_, open: string) => open + text,
  );
}
html = html.replace(
  "</head>",
  // < escaped so a "</script>" inside a value could never end the script early
  () =>
    `<script>window.__MEASUREMENTS__=${JSON.stringify(measurements).replace(/</g, "\\u003c")}</script></head>`,
);
await writeFile(page, html);

for (const row of measuredRows) {
  console.log(
    `${row.label}: ${row.value(measurements)} (${row.limit}) ${status(row.ok(measurements))}`,
  );
}
