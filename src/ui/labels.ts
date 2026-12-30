import type { Level, QuestionType } from '../logic/types';

export const TYPE_HE: Record<QuestionType, string> = {
  'sentence-completion': 'השלמת משפטים',
  restatement: 'ניסוח מחדש',
  reading: 'הבנת הנקרא',
};

export const TYPE_EN: Record<QuestionType, string> = {
  'sentence-completion': 'Sentence Completion',
  restatement: 'Restatement',
  reading: 'Reading',
};

export const LEVEL_HE: Record<Level, string> = { easy: 'קל', medium: 'בינוני', hard: 'קשה' };

/** 83000 -> "1:23" */
export function formatDuration(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function formatDate(ms: number): string {
  return new Date(ms).toLocaleString('he-IL', { dateStyle: 'medium', timeStyle: 'short' });
}
