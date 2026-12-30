import { countCorrect, findSet } from './attempt';
import type { Attempt, Level, QuestionSet, QuestionType } from './types';

export const MIN_SCORE = 50;
export const MAX_SCORE = 150;
const WEIGHTS: Record<Level, number> = { easy: 1, medium: 2, hard: 3 };
/** Best possible path: 4 medium + 19 hard questions. */
const MAX_WEIGHT = 65;
const MARGIN = 8;

export interface ScoreEstimate {
  score: number;
  low: number;
  high: number;
}

export interface TypeResult {
  type: QuestionType;
  correct: number;
  total: number;
}

const clamp = (value: number) => Math.min(MAX_SCORE, Math.max(MIN_SCORE, value));

/** Unofficial estimate, not calibrated to the real test. */
export function estimateScore(attempt: Attempt, bank: QuestionSet[]): ScoreEstimate {
  let weight = 0;
  for (const section of attempt.sections) {
    const set = findSet(bank, section.setId);
    if (set) weight += countCorrect(section, set) * WEIGHTS[section.level];
  }
  const score = clamp(Math.round(MIN_SCORE + (100 * weight) / MAX_WEIGHT));
  return { score, low: clamp(score - MARGIN), high: clamp(score + MARGIN) };
}

export function resultsByType(attempt: Attempt, bank: QuestionSet[]): TypeResult[] {
  const results: TypeResult[] = [];
  for (const section of attempt.sections) {
    const set = findSet(bank, section.setId);
    if (!set) continue;
    let entry = results.find((r) => r.type === section.type);
    if (!entry) {
      entry = { type: section.type, correct: 0, total: 0 };
      results.push(entry);
    }
    entry.correct += countCorrect(section, set);
    entry.total += set.questions.length;
  }
  return results;
}
