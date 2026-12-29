import { mkdir, rm, writeFile, readdir } from "node:fs/promises";
import { dirname } from "node:path";
import mammoth from "mammoth";
import sharp from "sharp";

/**
 * Converts a .docx into HTML for a page of the site: the реферат (scripts/docx-to-html.ts) and
 * each work on /library/ (scripts/works.ts).
 */
export type ConvertOptions = {
  input: string;
  output: string;
  /**
   * The page's path from the site root, with the trailing slash: "diss/", "library/becs-2025/".
   * Figures are written to public/<page> and linked as ./<page>figure-1.webp; heading links
   * point at ./<page>#id. Every page's <base> is the site root, so these work from any page.
   */
  page: string;
  /**
   * Where the page's text starts: the first heading or paragraph whose whole text is this
   * (case ignored), e.g. "ВВЕДЕНИЕ" or "Аннотация:". Everything before it (title page,
   * оценочный лист, задание, contents) belongs to the printed document. "" keeps everything
   * from the document's beginning. Default: the first heading.
   */
  from?: string;
  /** Figures are scaled down to this width at most, in px */
  maxWidth?: number;
  /** WebP quality of the figures, 1-100 */
  quality?: number;
  /**
   * Drop the English part at the end (an article's English title, authors, abstract and
   * keywords, a «Summary»): the site's text is Russian only.
   */
  withoutEnglishTail?: boolean;
};

/**
 * How the document's styles become HTML. Left of `=>`: a paragraph's Word style name;
 * right: the HTML to produce. Without :fresh, mammoth merges consecutive paragraphs
 * with the same mapping into one element, e.g. Two headings in a row would become a single <h2>
 * :fresh forces a new element each time.
 */
const styleMap = [
  // the page already has its own <h1> ("Реферат"), so every level shifts down one;
  // HTML stops at <h6>, so Heading 5 and 6 share it
  "p[style-name='Heading'] => h2:fresh",
  "p[style-name='Heading 1'] => h2:fresh",
  "p[style-name='Heading 2'] => h3:fresh",
  "p[style-name='Heading 3'] => h4:fresh",
  "p[style-name='Heading 4'] => h5:fresh",
  "p[style-name='Heading 5'] => h6:fresh",
  "p[style-name='Heading 6'] => h6:fresh",
  // the ВКР template's own heading styles
  "p[style-name='H1'] => h2:fresh",
  "p[style-name='H2'] => h3:fresh",
  // the practice reports' own heading styles
  "p[style-name='Заголвоок'] => h2:fresh",
  "p[style-name='Заголовки отчёт'] => h2:fresh",
  "p[style-name='ОТч'] => h2:fresh",
  // Word's table of contents: the page builds its own, so drop it
  "p[style-name='toc 1'] => !",
  "p[style-name='toc 2'] => !",
  "p[style-name='toc 3'] => !",
  "p[style-name='TOC Heading'] => !",
  // consecutive sources share ONE <ol class="sources">; each source is a fresh <li>
  "p[style-name='Bibliography'] => ol.sources > li:fresh",
  "p[style-name='Bib'] => ol.sources > li:fresh",
  // figure and table captions ("Рисунок 1 — …"), Word's built-in name and the template's
  "p[style-name='Caption'] => p.caption:fresh",
  "p[style-name='Cap'] => p.caption:fresh",
  // no :fresh on purpose: consecutive code lines merge into ONE <pre>, joined by newlines
  "p[style-name='Code'] => pre:separator('\\n')",
  "p[style-name='List Paragraph'] => p:fresh",
  "highlight => mark"
];

/** Fonts that mean "this is code"; the styleMap turns the style "Code" into <pre>. */
const CODE_FONT = /^(courier|consolas|cascadia|menlo|jetbrains)/i;

/** What this script needs to know about a piece of the document mammoth has read. */
type DocNode = {
  type: string; // "document", "paragraph", "run" (a piece of text with one look), "text"…
  children?: DocNode[];
  font?: string | null;
  styleName?: string | null;
};

/**
 * Some documents type code as ordinary paragraphs in Courier New, without the "Code" style.
 * Every paragraph whose whole text is in such a font gets that style, as if it had been chosen
 * in Word. Mammoth calls this once with the document, before it makes the HTML.
 */
function withCodeStyle(node: DocNode): DocNode {
  if (node.type === "paragraph") {
    const runs = (node.children ?? []).filter(
      (child) => child.type === "run" && child.children?.length, // an empty run has no text
    );
    const isCode =
      runs.length > 0 && runs.every((run) => CODE_FONT.test(run.font ?? ""));
    return isCode ? { ...node, styleName: "Code" } : node;
  }
  // the document, a table, a cell: look inside
  return node.children
    ? { ...node, children: node.children.map(withCodeStyle) }
    : node;
}

/** Plain text of an HTML fragment: it removes tags only; the text between them stays.
 * Examples:
 * "<strong>3.1 Обзор <a id="x"></a>международных</strong> источников " ->
 * "3.1 Обзор международных источников"
 */
function textOf(html: string): string {
  return html.replace(/<[^>]+>/g, "").trim();
}

/** URL-friendly id:
 * "3.1 Обзор международных источников" -> "3-1-обзор-международных-источников"
 * "«Цель» — и задачи!"                 -> "цель-и-задачи"
 * "  1) Итог  "                        -> "1-итог"
 */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-") // every run of non-letters/non-digits becomes one "-"
    .replace(/^-|-$/g, ""); // no "-" at the start or end
}

/**
 * "СПИСОК ИСТОЧНИКОВ" -> "Список источников". Only a heading with no lowercase letter at all
 * changes; Latin words keep their case (in a Russian heading they're abbreviations: REST, API).
 */
function sentenceCase(text: string): string {
  if (/\p{Ll}/u.test(text)) return text; // has a lowercase letter: typed that way on purpose
  const lower = text.replace(/\p{Script=Cyrillic}+/gu, (word) =>
    word.toLowerCase(),
  );
  return lower.replace(/\p{L}/u, (first) => first.toUpperCase()); // no g: the first letter only
}

/**
 * Every text starts at <h2>, whatever level its document starts with: an article whose top
 * headings are "Heading 2" (<h3>) looks the same as one that uses "Heading 1".
 */
function withTopLevelH2(html: string): string {
  const levels = [...html.matchAll(/<h([2-6])>/g)].map((m) => Number(m[1]));
  const shift = Math.min(...levels) - 2; // no headings: Infinity, and nothing to replace below
  return html.replace(
    /<(\/?)h([2-6])>/g,
    (_match, slash: string, level: string) => `<${slash}h${Number(level) - shift}>`,
  );
}

/** Titles every paper has. Some documents type them as plain or bold text, not as headings. */
const SECTION_TITLE =
  /^(введение|заключение|выводы|список (использованных источников|использованной литературы|литературы|источников))[.:]?$/i;

/**
 * Turns the paragraphs that only LOOK like headings into real ones: a known section title, or
 * a short line that is bold from start to end. Tables are skipped: a bold cell isn't a heading.
 */
function withTypedHeadings(html: string): string {
  // under real headings a bold line is a subsection; without any, it is a section itself
  const bold = /<h2>/.test(html) ? "h3" : "h2";
  return html.replace(
    /<table>[\s\S]*?<\/table>|<p>(.*?)<\/p>/g,
    (block, inner: string | undefined) => {
      if (inner === undefined || inner.includes("<img")) return block; // a table or a picture
      const text = textOf(inner);
      if (SECTION_TITLE.test(text)) return `<h2>${text}</h2>`;
      const isBold = /^<strong>[^<]*<\/strong>$/.test(inner);
      // ^letter or digit: «Сравнение …» in quotes is a table's name, not a section
      if (isBold && text.length < 120 && /^[\p{L}\d]/u.test(text))
        return `<${bold}>${text}</${bold}>`;
      return block;
    },
  );
}

/**
 * Word ends a numbered list where bullets begin, so "1. …" with its bullets, then "2. …" come
 * out as separate lists, each starting at 1. This puts the bullets inside their item and joins
 * the numbered lists back into one.
 */
function withJoinedLists(html: string): string {
  return html
    .replace(/<\/li><\/ol>(<ul>(?:<li>[^<]*<\/li>)+<\/ul>)/g, "$1</li></ol>")
    .replace(/(<\/ul><\/li>)<\/ol><ol>/g, "$1");
}

/** Makes the addresses typed as plain text clickable; existing links and tags stay as they are. */
function withLinks(html: string): string {
  return html.replace(
    /<a\b[\s\S]*?<\/a>|<[^>]+>|https?:\/\/[^\s<]+/g,
    (match) => {
      if (match.startsWith("<")) return match;
      const url = match.replace(/[).,;:]+$/, ""); // "(… https://site.ru)." - not part of the address
      return `<a href="${url}">${url}</a>${match.slice(url.length)}`;
    },
  );
}

/** «Список литературы», «Список использованных источников»… after withHeadingIds */
const SOURCES_HEADING =
  /<h[2-6] id="список-(?:использованн|литератур|источник)[^"]*">.*?<\/h[2-6]>/;

/**
 * Some documents number their sources through the "List Paragraph" style, which the styleMap
 * turns into plain paragraphs, without the numbers. The paragraphs right after the heading
 * become a numbered list again, so "[2]" in the text has a 2 to point at.
 */
function withNumberedSources(html: string): string {
  const heading = SOURCES_HEADING.exec(html);
  if (!heading) return html;
  const start = heading.index + heading[0].length;
  const run = /^(?:<p>(?:(?!<\/p>|<img)[\s\S])+<\/p>)+/.exec(html.slice(start));
  if (!run) return html; // already a list
  const items = run[0].replace(/<p>/g, "<li>").replace(/<\/p>/g, "</li>");
  return `${html.slice(0, start)}<ol>${items}</ol>${html.slice(start + run[0].length)}`;
}

/** Where the numbered source list begins and ends, or null when the document has none. */
function findSourceList(html: string): { start: number; end: number } | null {
  let start = html.indexOf('<ol class="sources">'); // Word's own Bibliography style
  if (start === -1) {
    const heading = SOURCES_HEADING.exec(html);
    if (!heading) return null;
    start = heading.index + heading[0].length;
    if (!html.startsWith("<ol>", start)) return null;
  }
  return { start, end: html.indexOf("</ol>", start) + "</ol>".length };
}

/**
 * Links every citation in the text to its source, and every source back to its first citation:
 * "[3]"     -> [<a href="./diss/#source-3" id="cite-3">3</a>]
 * "[27–29]" -> both numbers become links
 * Only for a document with a source list; the others stay as they are.
 */
function withCitations(html: string, page: string): string {
  const found = findSourceList(html);
  if (!found) return html;
  const list = html.slice(found.start, found.end);
  const total = (list.match(/<li>/g) ?? []).length;
  /** source number → the id of its first citation; 28 of "[27–29]" goes back to 27's link */
  const cited = new Map<string, string>();

  const text = html.slice(0, found.start).replace(
    // a whole link or a tag goes first, so a "[3]" inside them (an alt text) is never touched
    /<a\b[\s\S]*?<\/a>|<[^>]+>|\[\d+(?:\s*[,;–-]\s*\d+)*\]/g,
    (match) => {
      if (match.startsWith("<")) return match;
      const linked = match.replace(/\d+/g, (n) => {
        if (Number(n) < 1 || Number(n) > total) return n; // no such source: leave the text alone
        // only the first citation gets the id: ids are unique on a page
        const id = cited.has(n) ? "" : ` id="cite-${n}"`;
        if (id) cited.set(n, `cite-${n}`);
        return `<a href="./${page}#source-${n}"${id} aria-label="Источник ${n}">${n}</a>`;
      });
      for (const [, from, to] of match.matchAll(/(\d+)\s*[–-]\s*(\d+)/g)) {
        const target = cited.get(from);
        for (let n = Number(from) + 1; target && n < Number(to); n += 1)
          if (!cited.has(String(n))) cited.set(String(n), target);
      }
      return linked;
    },
  );

  let n = 0;
  const sources = list.replace(/<li>([\s\S]*?)<\/li>/g, (_match, inner: string) => {
    n += 1;
    const target = cited.get(String(n));
    const back = target
      ? ` <a href="./${page}#${target}" aria-label="Вернуться к тексту">↑</a>`
      : "";
    return `<li id="source-${n}">${inner}${back}</li>`;
  });
  return text + sources + html.slice(found.end); // the end: an appendix, if there is one
}

/**
 * INPUT: <h2>ВВЕДЕНИЕ</h2><p>Текст</p><h2>ВЫВОДЫ</h2>
 * GREEDY (.*) : group2="ВВЕДЕНИЕ</h2><p>Текст</p><h2>ВЫВОДЫ" <- ONE match, swallowing both headings
 * LAZY   (.*?): group2="ВВЕДЕНИЕ", group2="ВЫВОДЫ"           <- two matches, one per heading
 */
/**
 * Gives every heading an id the page can link to, with plain text inside (drops the
 * <strong> Word adds). ids must be unique on a page, so a repeat gets "-2", "-3"…
 */
function withHeadingIds(html: string, page: string): string {
  const used = new Map<string, number>(); // id → how many headings have produced it so far
  return html.replace(
    /<(h[2-6])>(.*?)<\/\1>/g,
    (_match, tag: string, inner: string) => {
      const text = sentenceCase(textOf(inner)).replace(/[.:]$/, ""); // "Рекомендации:"
      const base = slugify(text);
      const count = (used.get(base) ?? 0) + 1; // ?? 0: a Map returns undefined for an unseen key
      used.set(base, count);
      const id = count === 1 ? base : `${base}-${count}`;
      // the heading links to itself: a click puts #id in the address bar, ready to copy.
      // "./<page>#id", not "#id": the page's <base> points at the site root
      return `<${tag} id="${id}"><a href="./${page}#${id}">${text}</a></${tag}>`;
    },
  );
}

/**
 * Drops what belongs to the printed document only (title page, оценочный лист, задание,
 * «СОДЕРЖАНИЕ» with page numbers): the page has its own header and builds its own contents.
 * Starts at the element whose whole text is `from`, at the beginning when `from` is "",
 * or at the first heading without it.
 */
function startAt(html: string, from: string | undefined): string {
  if (from === "") return html;
  let start = -1;
  if (from) {
    const wanted = from.toUpperCase();
    for (const m of html.matchAll(/<(h[2-6]|p)\b[^>]*>(.*?)<\/\1>/g)) {
      if (textOf(m[2]).replace(/\s+/g, " ").toUpperCase() === wanted) {
        start = m.index;
        break;
      }
    }
    if (start === -1)
      throw new Error(`"${from}" not found: check the work's \`from\``);
  } else {
    start = html.search(/<h[2-6][ >]/); // index of the first heading, or -1 if none
  }
  return start === -1 ? html : html.slice(start); // no heading at all: keep everything
}

/**
 * Cuts the trailing run of elements written in English: each with Latin letters and no
 * Cyrillic, empty ones in between allowed. Stops at the first element with Russian text or
 * an image, so a report's appendix of slides stays. Nothing English at the end: unchanged.
 */
function withoutEnglishTail(html: string): string {
  const blocks = [
    ...html.matchAll(
      /<(h[2-6]|p|ol|ul|table|figure|pre)\b[^>]*>[\s\S]*?<\/\1>/g,
    ),
  ];
  let cut = -1;
  for (const block of blocks.reverse()) {
    if (/<img\b/.test(block[0])) break;
    const text = textOf(block[0]);
    if (/\p{Script=Cyrillic}/u.test(text)) break;
    if (/[A-Za-z]/.test(text)) cut = block.index; // English: the cut moves up to here
  }
  return cut === -1 ? html : html.slice(0, cut);
}

/** Converts one .docx; returns the HTML's size and the number of figures. */
export async function convertDocx({
  input,
  output,
  page,
  from,
  maxWidth = 1600,
  quality = 80,
  withoutEnglishTail: dropEnglish = false,
}: ConvertOptions): Promise<{ kb: number; figures: number }> {
  // public/ is copied to the site root on build
  const imagesDir = `public/${page}`;

  // Empty the folder but keep it: a running dev server stops serving a folder that was
  // deleted and recreated under it. Emptying still removes stale figures from an older version.
  await mkdir(imagesDir, { recursive: true });
  for (const name of await readdir(imagesDir)) {
    if (name.startsWith("figure-")) await rm(`${imagesDir}/${name}`);
  }

  let figureCount = 0;
  /** Each figure's pixel size, by its src: the <img> gets width/height, so the browser reserves its space. */
  const figureSizes = new Map<string, { width: number; height: number }>();
  /** Each figure becomes a WebP file instead of base64 inside the HTML. */
  const convertImage = mammoth.images.imgElement(async (image) => {
    // figureCount numbers the files in document order: figure-1.webp, figure-2.webp, and so on.
    figureCount += 1;
    const name = `figure-${figureCount}.webp`;
    const { width, height } = await sharp(await image.readAsBuffer())
      // scales down to maxWidth at most; withoutEnlargement: smaller images stay as they are
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality })
      .toFile(`${imagesDir}/${name}`);
    const src = `./${page}${name}`;
    figureSizes.set(src, { width, height });
    return { src };
  });

  const { value: raw, messages } = await mammoth.convertToHtml(
    { path: input },
    { styleMap, convertImage, transformDocument: withCodeStyle },
  );

  // the printed document's front matter goes first, so its bold lines never become headings
  const body = withTypedHeadings(withTopLevelH2(startAt(raw, from)));
  const text = withJoinedLists(withHeadingIds(body, page));
  const html = (dropEnglish ? withoutEnglishTail(text) : text)
    // a bold picture is still just a picture; a caption typed in the picture's own paragraph
    // moves to the next one, where the rule below expects it
    .replace(/<strong>(<img [^>]*>)<\/strong>/g, "$1")
    .replace(/<p>(<img [^>]*>)(Рис(?:унок|\.)[^<]*)<\/p>/g, "<p>$1</p><p>$2</p>")
    // image paragraphs (one or several in a row) followed by their "Рисунок N — …" or "Рис. N."
    // caption → <figure> + <figcaption>; the caption is also the alt text (the docx's own alt
    // text is the diagram's Graphviz source)
    .replace(
      /((?:<p><img [^>]*><\/p>)+)<p(?: class="caption")?>(?:<a id="[^"]*"><\/a>)?(Рис(?:унок|\.)[^<]*)<\/p>/g,
      (_match, images: string, caption: string) => {
        const imgs = [...images.matchAll(/src="([^"]+)"/g)].map(([, src]) => {
          // width/height: a lazy image is 0 px tall until it loads; with its size known, the
          // browser reserves the space up front, so a jump to a heading below it doesn't land short
          const size = figureSizes.get(src);
          const dims = size
            ? ` width="${size.width}" height="${size.height}"`
            : "";
          return `<img src="${src}"${dims} alt="${caption}" loading="lazy" />`;
        });
        return `<figure>${imgs.join("")}<figcaption>${caption}</figcaption></figure>`;
      },
    )
    // a figure without a "Рисунок" caption still gets its size and lazy loading
    // (mammoth writes alt before src when the docx has alt text; that text isn't a description)
    .replace(
      /<img (?:alt="[^"]*" )?src="([^"]+)" \/>/g,
      (_match, src: string) => {
        const size = figureSizes.get(src);
        const dims = size
          ? ` width="${size.width}" height="${size.height}"`
          : "";
        return `<img src="${src}"${dims} alt="" loading="lazy" />`;
      },
    )
    // the <ol> numbers the sources itself, so drop the typed "1. ", "2. "…
    .replace(/<li>\d+\.\s*/g, "<li>");

  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, withCitations(withNumberedSources(withLinks(html)), page));

  // mammoth reports what it couldn't map (unknown styles, unsupported elements)
  for (const m of messages) console.warn(`${input}: ${m.type}: ${m.message}`);
  return { kb: Buffer.byteLength(html) / 1024, figures: figureCount };
}
