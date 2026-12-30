import { describe, expect, it } from 'vitest';
import { BANK } from '../src/data/bank';
import { bankSchema } from '../src/data/schema';

const questions = BANK.flatMap((set) => set.questions);
const countSets = (type: string, level: string) =>
  BANK.filter((s) => s.type === type && s.level === level).length;

describe('question bank', () => {
  it('has the planned number of sets', () => {
    const count = (type: string) => ['easy', 'medium', 'hard'].map((level) => countSets(type, level));
    expect(count('sentence-completion')).toEqual([2, 3, 2]);
    expect(count('restatement')).toEqual([2, 2, 2]);
    expect(count('reading')).toEqual([1, 1, 1]);
    expect(questions).toHaveLength(61);
  });

  it('spreads correct answers over all four positions', () => {
    for (let position = 0; position < 4; position++) {
      const share = questions.filter((q) => q.correct === position).length / questions.length;
      expect(share).toBeGreaterThan(0.15);
      expect(share).toBeLessThan(0.35);
    }
  });

  it('does not make the correct option consistently the longest', () => {
    const longest = questions.filter((q) =>
      q.options.every((o, i) => i === q.correct || o.length < q.options[q.correct].length),
    );
    expect(longest.length / questions.length).toBeLessThan(0.4);
  });

  it('has passages of about 200-350 words', () => {
    for (const { passage } of BANK) {
      if (!passage) continue;
      const words = passage.paragraphs.join(' ').split(/\s+/).length;
      expect(words).toBeGreaterThanOrEqual(200);
      expect(words).toBeLessThanOrEqual(350);
    }
  });
});

describe('schema', () => {
  const broken = (change: (set: any) => void) => {
    const set = structuredClone(BANK[0]);
    change(set);
    return bankSchema.safeParse([set]).success;
  };
  it('accepts a valid set and rejects broken ones', () => {
    expect(broken(() => {})).toBe(true);
    expect(broken((s) => s.questions.pop())).toBe(false);
    expect(broken((s) => s.questions[0].options.pop())).toBe(false);
    expect(broken((s) => (s.questions[0].correct = 4))).toBe(false);
    expect(broken((s) => (s.questions[0].text = 'No blank here.'))).toBe(false);
    expect(broken((s) => (s.questions[0].explanation[1] = 'English only'))).toBe(false);
    expect(broken((s) => (s.questions[1].id = s.questions[0].id))).toBe(false);
    expect(broken((s) => (s.questions[0].level = 'hard'))).toBe(false);
  });
});
