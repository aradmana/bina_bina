import type { Level, QuestionSet, QuestionType } from './types';

/**
 * Simple approximation of section-level adaptivity.
 * The official AMIRNET algorithm is not public.
 */
export const LEVELS: Level[] = ['easy', 'medium', 'hard'];
export const FIRST_LEVEL: Level = 'medium';
const MOVE_UP_AT = 0.75;
const MOVE_DOWN_AT = 0.4;

export function nextLevel(level: Level, correct: number, total: number): Level {
  const ratio = correct / total;
  const index = LEVELS.indexOf(level);
  if (ratio >= MOVE_UP_AT) return LEVELS[Math.min(index + 1, LEVELS.length - 1)];
  if (ratio <= MOVE_DOWN_AT) return LEVELS[Math.max(index - 1, 0)];
  return level;
}

/**
 * Picks a set of the wanted type that was not used in this attempt.
 * Order of preference: closest level, then never seen, then least recently seen, then random.
 * `seenBefore` lists set ids from earlier attempts, oldest first.
 */
export function pickSet(
  bank: QuestionSet[],
  type: QuestionType,
  level: Level,
  usedInAttempt: string[],
  seenBefore: string[],
  random: () => number,
): QuestionSet {
  const available = bank.filter((set) => set.type === type && !usedInAttempt.includes(set.id));
  if (available.length === 0) throw new Error(`No unused ${type} set left in the question bank`);

  const levelDistance = (set: QuestionSet) =>
    Math.abs(LEVELS.indexOf(set.level) - LEVELS.indexOf(level));
  // lastIndexOf is -1 for a set that was never seen, so unseen sets rank first.
  const lastSeen = (set: QuestionSet) => seenBefore.lastIndexOf(set.id);

  const minDistance = Math.min(...available.map(levelDistance));
  const closest = available.filter((set) => levelDistance(set) === minDistance);
  const oldest = Math.min(...closest.map(lastSeen));
  const candidates = closest.filter((set) => lastSeen(set) === oldest);
  return candidates[Math.floor(random() * candidates.length)];
}
