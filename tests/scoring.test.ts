import { describe, expect, it } from 'vitest';
import { BANK } from '../src/data/bank';
import { nextSection, startAttempt } from '../src/logic/attempt';
import { estimateScore, resultsByType } from '../src/logic/scoring';
import { context, fillSection, START } from './helpers';

function play(correctPerSection: number[]) {
  const ctx = context();
  let attempt = startAttempt('a', START, ctx);
  for (const correct of correctPerSection) {
    attempt = nextSection(fillSection(attempt, correct), START + 1, ctx);
  }
  return attempt;
}

describe('score estimate', () => {
  it('is 150 for a perfect attempt, with the range clamped', () => {
    expect(estimateScore(play([4, 4, 5, 3, 3, 4]), BANK)).toEqual({ score: 150, low: 142, high: 150 });
  });
  it('is 50 when everything is wrong, with the range clamped', () => {
    expect(estimateScore(play([0, 0, 0, 0, 0, 0]), BANK)).toEqual({ score: 50, low: 50, high: 58 });
  });
  it('weights by section level and rounds', () => {
    // medium 2/4 -> medium 2/4 -> medium 3/5 -> medium 2/3 -> medium 2/3 -> medium 2/4
    // weight = 13 * 2 = 26 -> 50 + 100 * 26 / 65 = 90
    expect(estimateScore(play([2, 2, 3, 2, 2, 2]), BANK)).toEqual({ score: 90, low: 82, high: 98 });
  });
  it('breaks results down by question type', () => {
    expect(resultsByType(play([2, 2, 3, 2, 2, 2]), BANK)).toEqual([
      { type: 'sentence-completion', correct: 6, total: 12 },
      { type: 'reading', correct: 3, total: 5 },
      { type: 'restatement', correct: 4, total: 6 },
    ]);
  });
});
