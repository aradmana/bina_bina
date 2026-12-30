import { useEffect, useState } from 'react';
import { BANK } from '../data/bank';
import * as exam from '../logic/attempt';
import { EXAM_SECTIONS } from '../logic/examConfig';
import type { Attempt } from '../logic/types';
import {
  archiveAttempt,
  discardCurrentAttempt,
  loadCurrentAttempt,
  loadSeenSets,
  saveCurrentAttempt,
} from '../storage';

const TICK_MS = 250;

const context = (): exam.ExamContext => ({
  config: EXAM_SECTIONS,
  bank: BANK,
  seenBefore: loadSeenSets(),
  random: Math.random,
});

/** Restores the saved attempt, unless it refers to questions that no longer exist. */
function restore(): Attempt | null {
  const saved = loadCurrentAttempt();
  if (saved && !saved.sections.every((s) => exam.findSet(BANK, s.setId))) {
    discardCurrentAttempt(saved);
    return null;
  }
  return saved;
}

/** Connects the pure exam logic to React, the clock and localStorage. */
export function useExam(onFinished: (attemptId: string) => void) {
  const [attempt, setAttempt] = useState<Attempt | null>(restore);

  // The tick only checks for expiry. An unchanged attempt does not cause a re-render.
  useEffect(() => {
    const tick = () => setAttempt((a) => a && exam.expireSections(a, Date.now(), context()));
    tick();
    const timer = setInterval(tick, TICK_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!attempt) return;
    if (attempt.finishedAt === null) {
      saveCurrentAttempt(attempt);
    } else {
      archiveAttempt(attempt);
      setAttempt(null);
      onFinished(attempt.id);
    }
  }, [attempt, onFinished]);

  const change = (update: (a: Attempt) => Attempt) => setAttempt((a) => a && update(a));

  return {
    attempt,
    start: () => {
      const now = Date.now();
      setAttempt(exam.startAttempt(String(now), now, context()));
    },
    discard: () => {
      if (attempt) discardCurrentAttempt(attempt);
      setAttempt(null);
    },
    answer: (questionId: string, option: number) =>
      change((a) => exam.answerQuestion(a, questionId, option, Date.now())),
    toggleFlag: (questionId: string) => change((a) => exam.toggleFlag(a, questionId, Date.now())),
    goTo: (index: number) => change((a) => exam.goToQuestion(a, index, Date.now())),
    nextSection: () => change((a) => exam.nextSection(a, Date.now(), context())),
  };
}

export type Exam = ReturnType<typeof useExam>;
