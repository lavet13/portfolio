import { existsSync } from "node:fs";
import { readdir, rm } from "node:fs/promises";
import { convertDocx } from "./docx.ts";
import { works } from "../src/content/works.ts";

/**
 * Converts every work in src/content/works.ts from its .docx into src/content/works/<slug>.html,
 * with its figures in public/library/<slug>/. Both are generated and not committed.
 * Figures are smaller than the реферат's (800 px, WebP quality 50): the reports carry dozens
 * of screenshots, and the whole site has to stay under the portal's 3500 KB.
 *
 * Usage: node scripts/works.ts
 */
const DIR = "src/content/works";

// remove pages of works that were renamed or removed from the list
if (existsSync(DIR)) {
  for (const name of await readdir(DIR)) {
    if (name.endsWith(".html")) await rm(`${DIR}/${name}`);
  }
}

if (existsSync("public/library")) {
  const slugs = new Set(works.map((w) => w.slug));
  for (const name of await readdir("public/library")) {
    if (!slugs.has(name))
      await rm(`public/library/${name}`, { recursive: true });
  }
}

for (const work of works) {
  const input = `${DIR}/${work.docx}`;
  if (!existsSync(input)) throw new Error(`${work.slug}: ${input} not found`);
  const { kb, figures } = await convertDocx({
    input,
    output: `${DIR}/${work.slug}.html`,
    page: `library/${work.slug}/`,
    // no `from`: a work keeps its text from the start (an article's first heading may come
    // late, e.g. «Список литературы»); unlike the реферат, which starts at its first heading
    from: work.from ?? "",
    maxWidth: 800,
    quality: 50,
    withoutEnglishTail: true,
  });

  console.log(`${work.slug}: ${Math.round(kb)} KB of text, ${figures} figures`);
}

if (works.length === 0)
  console.log("no works in src/content/works.ts: nothing to convert");
