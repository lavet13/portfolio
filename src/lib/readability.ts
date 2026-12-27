export type Readability = {
  /** ASL: average sentence length, in words */
  sentenceLength: number;
  /** ASW: average word length, in syllables */
  wordLength: number;
  /** The Flesch index: the higher, the easier the text */
  index: number;
  /** All words of the prose, Latin ones and numbers too */
  words: number;
  /** Time to read them all, rounded up */
  minutes: number;
};

/** An adult's average over 17 languages (Trauzettel-Klosinski, Dietz: IReST, 2012). */
export const WORDS_PER_MINUTE = 184;

/**
 * The reading time and the Flesch index of a converted document. The index is with И. В. Оборнева's coefficients for Russian:
 * 206.835 − 1.3 × ASL − 60.1 × ASW.
 * Counts the prose only: headings, tables, code, captions and the source list aren't sentences.
 */
export function readabilityOf(html: string): Readability | undefined {
  const prose = html
    .replace(/<ol class="sources">[\s\S]*?<\/ol>/g, "")
    .replace(/<(h[1-6]|table|pre|figcaption)\b[\s\S]*?<\/\1>/g, "");

  const sentences: string[][] = []; // each sentence is its list of words
  let allWords = 0; // for the reading time: short lines and Latin words are read too

  // Every paragraph and list item. A match is [whole match, tag name, text inside]; the two
  // empty places in [, , block] skip the first two.
  //   <(p|li)\b[^>]*>   the opening tag, with any attributes
  //   ([\s\S]*?)        the text: any characters, as few as possible
  //   <\/\1>            the closing tag of the same name (\1 = what (p|li) matched)
  for (const [, , block] of prose.matchAll(
    /<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/g,
  )) {
    const text = block
      // tags inside the paragraph: "<", anything but ">", ">"
      .replace(/<[^>]+>/g, "")
      // entities, HTML's codes for special characters: "&nbsp;", "&amp;" -> a space
      .replace(/&[a-z]+;/g, " ")
      // links: "http", maybe "s", "://", then everything up to the next space
      .replace(/https?:\/\/\S+/g, "")
      // The dot of an abbreviation ("т. д.", "рис.") or an initial ("И. В.") doesn't end a
      // sentence, so drop it: "рис. 1" -> "рис 1".
      //   (?<![А-Яа-яЁё])   no Russian letter before: "г." matches, the end of "год." doesn't
      //   ([А-ЯЁ]|…)        group 1: one capital letter, or one of the listed abbreviations
      //   \.                a real dot (a bare . means "any character")
      //   "$1"              put group 1 back, without the dot
      .replace(
        /(?<![А-Яа-яЁё])([А-ЯЁ]|[тдепг]|гг|рис|см|др|им|ст|руб|англ)\./g,
        "$1",
      );

    // Words in any alphabet and numbers; "веб-сайт", "3.5" and "2025/26" are one word each.
    //   [\p{L}\p{N}]+      letters or digits
    //   (?:[-.,/]…)*      then any number of "one of - . , / and more letters or digits"
    // match returns null when it finds nothing: ?. and ?? turn that into 0
    allWords +=
      text.match(/[\p{L}\p{N}]+(?:[-.,/][\p{L}\p{N}]+)*/gu)?.length ?? 0;

    // Cut the paragraph into sentences.
    //   [.!?…]+           one or more end marks: ".", "?!", "..."
    //   (?=\s|$)          only before a space or the end of the text, so "3.5" stays whole
    for (const sentence of text.split(/[.!?…]+(?=\s|$)/)) {
      // Russian words only (syllables are counted by Russian vowels); "веб-сайт" is one word
      const words = sentence.match(/[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*/g) ?? [];
      // one or two words are a label, not a sentence
      if (words.length >= 3) sentences.push(words);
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
    words: allWords,
    minutes: Math.ceil(allWords / WORDS_PER_MINUTE),
  };
}
