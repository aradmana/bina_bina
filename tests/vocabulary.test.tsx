// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BANK } from '../src/data/bank';
import { findWordMark, WORD_LEVELS, WORDS } from '../src/data/words';
import { startAttempt } from '../src/logic/attempt';
import { personalQuestionLevel, personalSetLevel } from '../src/logic/personalLevel';
import { findListedWord, splitIntoUnits } from '../src/logic/vocabulary';
import { loadWordMarks, saveCurrentAttempt, saveWordMarks } from '../src/storage';
import { App } from '../src/ui/App';
import { context } from './helpers';

const completionSets = BANK.filter((s) => s.type === 'sentence-completion');
const isListed = (word: string) => WORDS.some((w) => w.text === word);

describe('word list', () => {
  it('has five levels and thousands of words', () => {
    expect(WORD_LEVELS).toHaveLength(5);
    expect(WORDS.length).toBeGreaterThan(5000);
  });
  it('has a Hebrew meaning for every word and no duplicates', () => {
    for (const { text, meaning } of WORDS) {
      expect(text).toMatch(/^[a-z][a-z' -]*$/);
      expect(meaning, text).toMatch(/^[^a-z|]*[\u05d0-\u05ea][^a-z|]*$/i);
    }
    expect(new Set(WORDS.map((w) => w.text)).size).toBe(WORDS.length);
  });
  it('contains every sentence completion option, in some form', () => {
    const listed = new Set(WORDS.map((w) => w.text));
    const options = completionSets.flatMap((s) => s.questions.flatMap((q) => q.options));
    expect(options.filter((o) => !findListedWord(o, (w) => listed.has(w)))).toEqual([]);
  });
  it.each([
    ['Studies', 'study'], ['making', 'make'], ['stopped', 'stop'], ['easily', 'easy'],
    ['wrote', 'write'], ['found', 'find'], ['looked for', 'look for'], ['xyzzy', null],
  ])('finds %s as %s', (text, expected) => {
    expect(findListedWord(text, isListed)).toBe(expected);
  });
  it('keeps every word when splitting into units', () => {
    expect(splitIntoUnits(WORD_LEVELS[0]).flat()).toEqual(WORD_LEVELS[0]);
  });
});

describe('personal level', () => {
  const hardSet = completionSets.find((s) => s.level === 'hard')!;
  const question = hardSet.questions[0];
  const markAll = (texts: string[], known: boolean) =>
    Object.fromEntries(
      texts.map((t) => [findListedWord(t, isListed)!, known]),
    );
  const levelWith = (marks: Record<string, boolean>) =>
    personalQuestionLevel(question, (w) => findWordMark(w, marks));

  it('does not change without marks', () => {
    for (const set of BANK) expect(personalSetLevel(set, () => undefined)).toBe(set.level);
  });
  it('is one level easier when all four options are known', () => {
    expect(levelWith(markAll(question.options, true))).toBe('medium');
    expect(levelWith(markAll(question.options.slice(0, 3), true))).toBe('hard');
  });
  it('is one level harder with two unknown words', () => {
    const easy = completionSets.find((s) => s.level === 'easy')!.questions[0];
    const marks = markAll(easy.options.slice(0, 2), false);
    expect(personalQuestionLevel(easy, (w) => findWordMark(w, marks))).toBe('medium');
  });
  it('moves a set when at least half of its questions move', () => {
    const know = (count: number) =>
      markAll(hardSet.questions.slice(0, count).flatMap((q) => q.options), true);
    const setLevel = (count: number) =>
      personalSetLevel(hardSet, (w) => findWordMark(w, know(count)));
    expect(setLevel(1)).toBe('hard');
    expect(setLevel(2)).toBe('medium');
  });
  it('leaves reading and restatement alone', () => {
    const reading = BANK.find((s) => s.type === 'reading' && s.level === 'hard')!;
    expect(personalSetLevel(reading, () => true)).toBe('hard');
  });
});

describe('vocabulary screens', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '#/vocabulary/1/1';
  });
  afterEach(cleanup);
  const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
  const [first, second] = WORD_LEVELS[0];

  it('marks words, saves them and continues from the same place', () => {
    render(<App />);
    click('יודע/ת');
    expect(screen.getByText(first.meaning)).toBeTruthy(); // same card, now with its translation
    expect(screen.getByRole('button', { name: 'יודע/ת' }).getAttribute('aria-pressed')).toBe('true');
    click('הבאה ←');
    expect(screen.queryByText(second.meaning)).toBeNull();
    click('לא יודע/ת');
    click('הבאה ←');
    expect(loadWordMarks()).toEqual({ [first.text]: true, [second.text]: false });

    cleanup();
    render(<App />);
    expect(screen.getByText('מילה 3 מתוך 20')).toBeTruthy();
  });

  it('moves between words without marking them, and lists them at the end', () => {
    render(<App />);
    for (let i = 0; i < 19; i++) click('הבאה ←');
    click('→ הקודמת');
    click('הבאה ←');
    click('לסיכום ←');
    expect(loadWordMarks()).toEqual({});
    expect(screen.getByText('ידעת 0 מתוך 20 מילים')).toBeTruthy();
    click('חזרה למילים שלא סומנו (20)');
    expect(screen.getByText('מילה 1 מתוך 20')).toBeTruthy();
  });

  it('reviews only missed words, and a known word leaves the list', () => {
    saveWordMarks({ [first.text]: true, [second.text]: false });
    window.location.hash = '#/vocabulary/review';
    render(<App />);
    expect(screen.getByText('מילה 1 מתוך 1')).toBeTruthy();
    click('יודע/ת');
    click('לסיכום ←');
    expect(screen.getByText('ידעת 1 מתוך 1 מילים')).toBeTruthy();
    expect(loadWordMarks()[second.text]).toBe(true);
  });

  it('offers a hard set as medium practice to a user who knows its words', () => {
    saveWordMarks(Object.fromEntries(WORDS.map((w) => [w.text, true])));
    window.location.hash = '#/practice';
    render(<App />);
    click('התחלת תרגול'); // sentence completion, medium
    expect(screen.getByText('hard · for you: medium')).toBeTruthy();
  });

  it('is closed during a simulation', () => {
    saveCurrentAttempt(startAttempt('a', Date.now(), context()));
    render(<App />);
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'לאוצר המילים' }).disabled).toBe(true);
  });
});
