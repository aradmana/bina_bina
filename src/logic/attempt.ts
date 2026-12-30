import { FIRST_LEVEL, nextLevel, pickSet } from './adaptivity';
import type { Attempt, Level, QuestionSet, SectionConfig, SectionState } from './types';

/**
 * Exam state machine. Every function is pure: it takes an attempt and returns a new one,
 * or the same object when nothing changed. The current time is always an argument.
 */
export interface ExamContext {
  config: SectionConfig[];
  bank: QuestionSet[];
  /** Set ids from earlier attempts, oldest first. */
  seenBefore: string[];
  random: () => number;
}

export function startAttempt(id: string, now: number, ctx: ExamContext): Attempt {
  const first = openSection(ctx, 0, FIRST_LEVEL, [], now);
  return { id, startedAt: now, finishedAt: null, sections: [first] };
}

export function currentSection(attempt: Attempt): SectionState {
  return attempt.sections[attempt.sections.length - 1];
}

export function findSet(bank: QuestionSet[], setId: string): QuestionSet | undefined {
  return bank.find((set) => set.id === setId);
}

export function countCorrect(section: SectionState, set: QuestionSet): number {
  return set.questions.filter((q) => section.answers[q.id] === q.correct).length;
}

export function allAnswered(section: SectionState, set: QuestionSet): boolean {
  return set.questions.every((q) => section.answers[q.id] !== undefined);
}

export function remainingMs(section: SectionState, now: number): number {
  return Math.max(0, section.endsAt - now);
}

export function answerQuestion(
  attempt: Attempt,
  questionId: string,
  option: number,
  now: number,
): Attempt {
  return updateSection(attempt, now, (section) => ({
    ...section,
    answers: { ...section.answers, [questionId]: option },
  }));
}

export function toggleFlag(attempt: Attempt, questionId: string, now: number): Attempt {
  return updateSection(attempt, now, (section) => ({
    ...section,
    flagged: section.flagged.includes(questionId)
      ? section.flagged.filter((id) => id !== questionId)
      : [...section.flagged, questionId],
  }));
}

export function goToQuestion(attempt: Attempt, index: number, now: number): Attempt {
  return updateSection(attempt, now, (section) => ({ ...section, currentIndex: index }));
}

/** The "Next Section" button. Does nothing unless every question is answered. */
export function nextSection(attempt: Attempt, now: number, ctx: ExamContext): Attempt {
  const section = currentSection(attempt);
  const set = findSet(ctx.bank, section.setId);
  if (!isOpen(attempt, now) || !set || !allAnswered(section, set)) return attempt;
  return closeSection(attempt, now, false, ctx);
}

/**
 * Advances past every section whose time has run out. The next section starts at the moment
 * the previous one expired, so closing the app never stops the clock.
 */
export function expireSections(attempt: Attempt, now: number, ctx: ExamContext): Attempt {
  let result = attempt;
  while (result.finishedAt === null && currentSection(result).endsAt <= now) {
    result = closeSection(result, currentSection(result).endsAt, true, ctx);
  }
  return result;
}

function isOpen(attempt: Attempt, now: number): boolean {
  return attempt.finishedAt === null && now < currentSection(attempt).endsAt;
}

function updateSection(
  attempt: Attempt,
  now: number,
  change: (section: SectionState) => SectionState,
): Attempt {
  if (!isOpen(attempt, now)) return attempt;
  return {
    ...attempt,
    sections: [...attempt.sections.slice(0, -1), change(currentSection(attempt))],
  };
}

function closeSection(attempt: Attempt, at: number, expired: boolean, ctx: ExamContext): Attempt {
  const closed: SectionState = { ...currentSection(attempt), finishedAt: at, expired };
  const sections = [...attempt.sections.slice(0, -1), closed];
  if (sections.length === ctx.config.length) return { ...attempt, sections, finishedAt: at };

  const set = findSet(ctx.bank, closed.setId);
  const level = set
    ? nextLevel(closed.level, countCorrect(closed, set), set.questions.length)
    : closed.level;
  const usedSets = sections.map((s) => s.setId);
  return { ...attempt, sections: [...sections, openSection(ctx, sections.length, level, usedSets, at)] };
}

function openSection(
  ctx: ExamContext,
  index: number,
  level: Level,
  usedSets: string[],
  now: number,
): SectionState {
  const config = ctx.config[index];
  const set = pickSet(ctx.bank, config.type, level, usedSets, ctx.seenBefore, ctx.random);
  return {
    configId: config.id,
    type: config.type,
    level: set.level,
    setId: set.id,
    startedAt: now,
    endsAt: now + config.minutes * 60_000,
    finishedAt: null,
    expired: false,
    currentIndex: 0,
    answers: {},
    flagged: [],
  };
}
