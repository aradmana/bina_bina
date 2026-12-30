import { BANK } from '../src/data/bank';
import { currentSection, findSet, type ExamContext } from '../src/logic/attempt';
import { EXAM_SECTIONS } from '../src/logic/examConfig';
import type { Attempt } from '../src/logic/types';

export const START = 1_000_000;
export const MINUTE = 60_000;

export const context = (overrides: Partial<ExamContext> = {}): ExamContext => ({
  config: EXAM_SECTIONS,
  bank: BANK,
  seenBefore: [],
  random: () => 0,
  ...overrides,
});

/** Answers the whole current section directly: the first `correct` questions right, the rest wrong. */
export function fillSection(attempt: Attempt, correct: number): Attempt {
  const section = currentSection(attempt);
  const { questions } = findSet(BANK, section.setId)!;
  const answers = Object.fromEntries(
    questions.map((q, i) => [q.id, i < correct ? q.correct : (q.correct + 1) % 4]),
  );
  return { ...attempt, sections: [...attempt.sections.slice(0, -1), { ...section, answers }] };
}
