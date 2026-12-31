import { LEVELS } from './adaptivity';
import type { Level, Question, QuestionSet } from './types';

/**
 * Personal difficulty for sentence completion, on top of the fixed level of each question.
 * It is used in practice only: a simulation and its score always use the fixed levels.
 */

/** true = the user knows the word, false = does not know it, undefined = not marked. */
type MarkOf = (word: string) => boolean | undefined;

const UNKNOWN_WORDS_FOR_HARDER = 2;

/** -1 = one level easier for this user, 1 = one level harder, 0 = no change. */
function levelShift(question: Question, markOf: MarkOf): number {
  const options = question.options.map(markOf);
  const sentence = (question.text.match(/[a-z]+/gi) ?? []).map(markOf);
  const unknown = [...options, ...sentence].filter((mark) => mark === false).length;
  if (unknown >= UNKNOWN_WORDS_FOR_HARDER) return 1;
  if (unknown === 0 && options.every((mark) => mark === true)) return -1;
  return 0;
}

const shiftLevel = (level: Level, shift: number): Level =>
  LEVELS[Math.min(Math.max(LEVELS.indexOf(level) + shift, 0), LEVELS.length - 1)];

export function personalQuestionLevel(question: Question, markOf: MarkOf): Level {
  if (question.type !== 'sentence-completion') return question.level;
  return shiftLevel(question.level, levelShift(question, markOf));
}

/** A set moves when the change in its questions adds up to at least half of them. */
export function personalSetLevel(set: QuestionSet, markOf: MarkOf): Level {
  if (set.type !== 'sentence-completion') return set.level;
  const sum = set.questions.reduce((total, q) => total + levelShift(q, markOf), 0);
  const moves = Math.abs(sum) >= set.questions.length / 2;
  return moves ? shiftLevel(set.level, Math.sign(sum)) : set.level;
}
