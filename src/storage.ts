import type { Attempt } from './logic/types';
import type { WordMarks } from './logic/vocabulary';

/** All localStorage access lives here. Broken or missing data falls back to a default. */
export type Theme = 'light' | 'dark';

export interface Settings {
  theme: Theme;
  /** 0 = normal, 1 = large, 2 = extra large */
  textSize: number;
  timerHidden: boolean;
}

const KEYS = {
  current: 'amirnet.currentAttempt',
  history: 'amirnet.history',
  seenSets: 'amirnet.seenSets',
  settings: 'amirnet.settings',
  words: 'amirnet.words',
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Could not save to localStorage', error);
  }
}

export const loadCurrentAttempt = () => read<Attempt | null>(KEYS.current, null);
export const saveCurrentAttempt = (attempt: Attempt) => write(KEYS.current, attempt);

/** Finished attempts, newest first. */
export const loadHistory = () => read<Attempt[]>(KEYS.history, []);

/** Set ids from earlier attempts, oldest first. */
export const loadSeenSets = () => read<string[]>(KEYS.seenSets, []);

/** Moves the given sets to the end (most recent) of the seen list. */
export function markSetsSeen(setIds: string[]): void {
  const earlier = loadSeenSets().filter((id) => !setIds.includes(id));
  write(KEYS.seenSets, [...earlier, ...setIds]);
}

/** Clears the active attempt but remembers which sets it showed. */
export function discardCurrentAttempt(attempt: Attempt): void {
  markSetsSeen(attempt.sections.map((s) => s.setId));
  localStorage.removeItem(KEYS.current);
}

/** Moves a finished attempt into the history. Safe to call twice. */
export function archiveAttempt(attempt: Attempt): void {
  const others = loadHistory().filter((a) => a.id !== attempt.id);
  write(KEYS.history, [attempt, ...others]);
  discardCurrentAttempt(attempt);
}

export const loadWordMarks = () => read<WordMarks>(KEYS.words, {});
export const saveWordMarks = (marks: WordMarks) => write(KEYS.words, marks);

export function loadSettings(prefersDark: boolean): Settings {
  const defaults: Settings = {
    theme: prefersDark ? 'dark' : 'light',
    textSize: 0,
    timerHidden: false,
  };
  return { ...defaults, ...read<Partial<Settings>>(KEYS.settings, {}) };
}

export const saveSettings = (settings: Settings) => write(KEYS.settings, settings);
