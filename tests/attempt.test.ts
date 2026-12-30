import { describe, expect, it } from 'vitest';
import {
  answerQuestion,
  currentSection,
  expireSections,
  findSet,
  goToQuestion,
  nextSection,
  remainingMs,
  startAttempt,
  toggleFlag,
} from '../src/logic/attempt';
import { EXAM_SECTIONS } from '../src/logic/examConfig';
import { context, fillSection, MINUTE, START } from './helpers';

const ctx = context();
const start = () => startAttempt('a', START, ctx);

describe('section order and timing', () => {
  it('has six sections, 23 questions and 39 minutes in the official order', () => {
    expect(EXAM_SECTIONS.map((s) => [s.type, s.questionCount, s.minutes])).toEqual([
      ['sentence-completion', 4, 4],
      ['sentence-completion', 4, 4],
      ['reading', 5, 15],
      ['restatement', 3, 6],
      ['restatement', 3, 6],
      ['sentence-completion', 4, 4],
    ]);
  });

  it('runs all sections in order and then finishes', () => {
    let attempt = start();
    for (let i = 0; i < 6; i++) {
      const section = currentSection(attempt);
      expect(section.configId).toBe(EXAM_SECTIONS[i].id);
      expect(findSet(ctx.bank, section.setId)!.questions).toHaveLength(EXAM_SECTIONS[i].questionCount);
      expect(section.endsAt - section.startedAt).toBe(EXAM_SECTIONS[i].minutes * MINUTE);
      attempt = nextSection(fillSection(attempt, 2), START + (i + 1) * 1000, ctx);
    }
    expect(attempt.finishedAt).toBe(START + 6000);
    expect(attempt.sections).toHaveLength(6);
  });

  it('does not carry unused time over', () => {
    const attempt = nextSection(fillSection(start(), 4), START + 1000, ctx);
    expect(currentSection(attempt).endsAt).toBe(START + 1000 + 4 * MINUTE);
  });
});

describe('Next Section rule', () => {
  it('does nothing until every question is answered', () => {
    const attempt = start();
    expect(nextSection(attempt, START + 1, ctx)).toBe(attempt);

    const { questions } = findSet(ctx.bank, currentSection(attempt).setId)!;
    let partly = attempt;
    for (const q of questions.slice(0, 3)) partly = answerQuestion(partly, q.id, 0, START + 1);
    expect(nextSection(partly, START + 2, ctx)).toBe(partly);

    const full = answerQuestion(partly, questions[3].id, 0, START + 3);
    expect(nextSection(full, START + 4, ctx).sections).toHaveLength(2);
  });

  it('never changes an earlier section', () => {
    const second = nextSection(fillSection(start(), 4), START + 1, ctx);
    const oldQuestion = findSet(ctx.bank, second.sections[0].setId)!.questions[0].id;
    const after = answerQuestion(second, oldQuestion, 3, START + 2);
    expect(after.sections[0]).toBe(second.sections[0]);
  });
});

describe('working inside a section', () => {
  it('moves freely, changes answers and toggles flags', () => {
    const attempt = start();
    const id = findSet(ctx.bank, currentSection(attempt).setId)!.questions[2].id;
    let a = goToQuestion(attempt, 2, START);
    a = answerQuestion(a, id, 1, START);
    a = answerQuestion(a, id, 3, START);
    a = toggleFlag(a, id, START);
    expect(currentSection(a)).toMatchObject({ currentIndex: 2, answers: { [id]: 3 }, flagged: [id] });
    expect(currentSection(toggleFlag(a, id, START)).flagged).toEqual([]);
  });
});

describe('expiry', () => {
  it('advances exactly at the end timestamp, keeping partial answers', () => {
    const id = findSet(ctx.bank, currentSection(start()).setId)!.questions[0].id;
    const attempt = answerQuestion(start(), id, 2, START);
    const end = START + 4 * MINUTE;
    expect(expireSections(attempt, end - 1, ctx)).toBe(attempt);

    const advanced = expireSections(attempt, end, ctx);
    expect(advanced.sections).toHaveLength(2);
    expect(advanced.sections[0]).toMatchObject({ expired: true, finishedAt: end, answers: { [id]: 2 } });
    expect(currentSection(advanced).startedAt).toBe(end);
  });

  it('counts unanswered questions as wrong when choosing the next level', () => {
    const advanced = expireSections(start(), START + 4 * MINUTE, ctx);
    expect(currentSection(advanced).level).toBe('easy');
  });

  it('rejects answers after time ran out', () => {
    const attempt = start();
    expect(answerQuestion(attempt, 'any', 1, START + 4 * MINUTE)).toBe(attempt);
    const full = fillSection(attempt, 4);
    expect(nextSection(full, START + 4 * MINUTE, ctx)).toBe(full);
  });

  it('expires several sections back to back after a long absence', () => {
    // 4 + 4 minutes gone, and 5 minutes into the 15 minute reading section
    const attempt = expireSections(start(), START + 13 * MINUTE, ctx);
    expect(attempt.sections).toHaveLength(3);
    expect(remainingMs(currentSection(attempt), START + 13 * MINUTE)).toBe(10 * MINUTE);
  });

  it('finishes 39 minutes after the start if nothing happens', () => {
    const attempt = expireSections(start(), START + 500 * MINUTE, ctx);
    expect(attempt.finishedAt).toBe(START + 39 * MINUTE);
    expect(attempt.sections).toHaveLength(6);
  });
});
