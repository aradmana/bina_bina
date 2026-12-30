import { describe, expect, it } from 'vitest';
import { BANK } from '../src/data/bank';
import { nextLevel, pickSet } from '../src/logic/adaptivity';
import { currentSection, nextSection, startAttempt } from '../src/logic/attempt';
import type { Attempt } from '../src/logic/types';
import { context, fillSection, START } from './helpers';

describe('level changes', () => {
  it.each([
    ['medium', 3, 4, 'hard'],
    ['medium', 2, 4, 'medium'],
    ['medium', 1, 4, 'easy'],
    ['medium', 4, 5, 'hard'],
    ['medium', 3, 5, 'medium'],
    ['medium', 2, 5, 'easy'], // exactly 40%
    ['medium', 2, 3, 'medium'],
    ['medium', 1, 3, 'easy'],
    ['hard', 4, 4, 'hard'],
    ['easy', 0, 4, 'easy'],
    ['easy', 4, 4, 'medium'],
    ['hard', 0, 3, 'medium'],
  ] as const)('%s with %i/%i correct -> %s', (level, correct, total, expected) => {
    expect(nextLevel(level, correct, total)).toBe(expected);
  });

  it('starts at medium', () => {
    expect(startAttempt('a', START, context()).sections[0].level).toBe('medium');
  });
});

/** Plays an attempt; plan[i] is the number of correct answers in section i. */
function play(plan: number[], seed: number): Attempt {
  // Small deterministic generator, so a failure can be reproduced.
  let state = seed;
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
  const ctx = context({ random });
  let attempt = startAttempt('a', START, ctx);
  plan.forEach((correct, i) => {
    attempt = nextSection(fillSection(attempt, correct), START + i + 1, ctx);
  });
  return attempt;
}

describe('no repeats within an attempt', () => {
  it('holds on every level path, without ever leaving the wanted level', () => {
    // down / stay / up for sections of 4, 4, 5, 3, 3 questions
    const outcomes = [[0, 2, 4], [0, 2, 4], [0, 3, 5], [0, 2, 3], [0, 2, 3]];
    let plans: number[][] = [[]];
    for (const options of outcomes) plans = plans.flatMap((p) => options.map((o) => [...p, o]));
    expect(plans).toHaveLength(243);

    plans.forEach((plan, i) => {
      const attempt = play([...plan, 0], i + 1);
      const ids = attempt.sections.map((s) => s.setId);
      expect(new Set(ids).size).toBe(6);
      for (let s = 1; s < 6; s++) {
        const total = BANK.find((set) => set.id === ids[s - 1])!.questions.length;
        const wanted = nextLevel(attempt.sections[s - 1].level, plan[s - 1], total);
        expect(attempt.sections[s].level).toBe(wanted);
      }
    });
  });
});

describe('choosing sets across attempts', () => {
  const mediumSets = BANK.filter((s) => s.type === 'sentence-completion' && s.level === 'medium').map(
    (s) => s.id,
  );
  const pick = (seen: string[], used: string[] = []) =>
    pickSet(BANK, 'sentence-completion', 'medium', used, seen, () => 0).id;

  it('prefers a set that was not seen before', () => {
    const seen = mediumSets.filter((id) => id !== 'sc-medium-2');
    expect(pick(seen)).toBe('sc-medium-2');
  });
  it('falls back to the least recently seen set', () => {
    const others = mediumSets.filter((id) => id !== 'sc-medium-3');
    expect(pick(['sc-medium-3', ...others])).toBe('sc-medium-3');
  });
  it('falls back to the closest level when the wanted one is used up', () => {
    const id = pick([], mediumSets);
    expect(id).toMatch(/^sc-(easy|hard)-/);
  });
  it('keeps the current section playable after a fallback', () => {
    expect(currentSection(play([4, 4], 7)).type).toBe('reading');
  });
});
