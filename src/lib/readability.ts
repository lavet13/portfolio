export type Readability = {
  /** ASL: average sentence length, in words */
  sentenceLength: number;
  /** ASW: average word length, in syllables */
  wordLength: number;
  /** The Flesch index: the higher, the easier the text */
  index: number;
};

/**
 * The Flesch index of a converted document, with И. В. Оборнева's coefficients for Russian:
 * 206.835 − 1.3 × ASL − 60.1 × ASW.
 * Counts the prose only: headings, tables, code, captions and the source list aren't sentences.
 */
export function readabilityOf(html: string): Readability | undefined {
  const prose = html
    .replace(/<ol class="sources">[\s\S]*?<\/ol>/g, "")
    .replace(/<(h[1-6]|table|pre|figcaption)\b[\s\S]*?<\/\1>/g, "");

  const sentences: string[][] = []; // each sentence is its list of words
  for (const [, , block] of prose.matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    const text = block
      .replace(/<[^>]+>/g, "") // tags
      .replace(/&[a-z]+;/g, " ") // entities
      .replace(/https?:\/\/\S+/g, "")
      // the dot of "т. д.", "г.", "рис." or an initial ("И. В.") doesn't end a sentence
      .replace(
        /(?<![А-Яа-яЁё])([А-ЯЁ]|[тдепг]|гг|рис|см|др|им|ст|руб|англ)\./g,
        "$1",
      );
    for (const sentence of text.split(/[.!?…]+(?=\s|$)/)) {
      const words = sentence.match(/[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*/g) ?? [];
      if (words.length >= 3) sentences.push(words); // shorter: a label, not a sentence
    }
  }

  const words = sentences.flat();
  if (words.length === 0) return undefined;
  // a Russian word has as many syllables as vowels
  const syllables = words.join(" ").match(/[аеёиоуыэюя]/gi)?.length ?? 0;
  const sentenceLength = words.length / sentences.length;
  const wordLength = syllables / words.length;
  return {
    sentenceLength,
    wordLength,
    index: 206.835 - 1.3 * sentenceLength - 60.1 * wordLength,
  };
}
