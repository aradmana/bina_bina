import { findListedWord, type WordMarks } from '../logic/vocabulary';
import level1 from './words/level-1.txt?raw';
import level2 from './words/level-2.txt?raw';
import level3 from './words/level-3.txt?raw';
import level4 from './words/level-4.txt?raw';
import level5 from './words/level-5.txt?raw';

export interface Word {
  text: string;
  /** Hebrew */
  meaning: string;
}

/** Each line of a word file is "word|Hebrew meaning". */
const parse = (file: string): Word[] =>
  file.trim().split(/\r?\n/).map((line) => {
    const [text, meaning] = line.split('|');
    return { text, meaning };
  });

/** Level 1 (easiest) is at index 0, level 5 at index 4. */
export const WORD_LEVELS: Word[][] = [level1, level2, level3, level4, level5].map(parse);
export const WORDS: Word[] = WORD_LEVELS.flat();

const listed = new Set(WORDS.map((w) => w.text));

/** How the user marked a word that appears in a text, in any form ("studies" -> "study"). */
export function findWordMark(text: string, marks: WordMarks): boolean | undefined {
  const word = findListedWord(text, (w) => listed.has(w));
  return word === null ? undefined : marks[word];
}
