/** The user's own marks: word -> true (knew it) or false (did not know it). */
export type WordMarks = Record<string, boolean>;

export const UNIT_SIZE = 20;

/** Splits a level into units of 20 words, in file order. */
export function splitIntoUnits<T>(words: T[]): T[][] {
  const units: T[][] = [];
  for (let i = 0; i < words.length; i += UNIT_SIZE) units.push(words.slice(i, i + UNIT_SIZE));
  return units;
}

const IRREGULAR: Record<string, string> = {
  ate: 'eat', became: 'become', began: 'begin', brought: 'bring', built: 'build', bought: 'buy',
  caught: 'catch', chose: 'choose', chosen: 'choose', came: 'come', drew: 'draw', drawn: 'draw',
  driven: 'drive', drove: 'drive', fallen: 'fall', fell: 'fall', felt: 'feel', fought: 'fight', found: 'find', forgot: 'forget',
  gave: 'give', given: 'give', grew: 'grow', grown: 'grow', held: 'hold', hid: 'hide', hidden: 'hide',
  kept: 'keep', knew: 'know', known: 'know', led: 'lead', left: 'leave', lost: 'lose',
  made: 'make', meant: 'mean', met: 'meet', overcame: 'overcome', paid: 'pay', ran: 'run',
  said: 'say', saw: 'see', seen: 'see', sent: 'send', shown: 'show', slept: 'sleep', sold: 'sell',
  sought: 'seek', spent: 'spend', spoke: 'speak', stole: 'steal', stolen: 'steal', stood: 'stand',
  taken: 'take', taught: 'teach', thought: 'think', threw: 'throw', told: 'tell', took: 'take',
  understood: 'understand', withdrew: 'withdraw', withdrawn: 'withdraw', won: 'win',
  worn: 'wear', written: 'write', wrote: 'write', children: 'child', men: 'man', women: 'woman',
  criteria: 'criterion', phenomena: 'phenomenon',
};

/** Endings to remove and what to put instead: "studies" -> "study", "making" -> "make". */
const ENDINGS: [RegExp, string][] = [
  [/s$/, ''], [/es$/, ''], [/ies$/, 'y'],
  [/d$/, ''], [/ed$/, ''], [/ied$/, 'y'], [/(.)\1ed$/, '$1'],
  [/ing$/, ''], [/ing$/, 'e'], [/(.)\1ing$/, '$1'],
  [/ly$/, ''], [/ily$/, 'y'], [/ly$/, 'le'], [/ally$/, ''],
];

/** Finds the list entry for a word as it appears in a text, or null if it is not in the list. */
export function findListedWord(text: string, isListed: (word: string) => boolean): string | null {
  // In a phrase such as "looked for" only the first word changes its form.
  const [word, ...rest] = text.toLowerCase().split(' ');
  // Irregular forms first: in a text, "found" is usually "find" and not "to found".
  const forms = [IRREGULAR[word] ?? word, word];
  for (const [ending, replacement] of ENDINGS) forms.push(word.replace(ending, replacement));
  return forms.map((form) => [form, ...rest].join(' ')).find(isListed) ?? null;
}
