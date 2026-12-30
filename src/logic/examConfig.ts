import type { SectionConfig } from './types';

/** The exam, in order. Add future sections (experimental, writing) here. */
export const EXAM_SECTIONS: SectionConfig[] = [
  { id: 'sc-1', type: 'sentence-completion', questionCount: 4, minutes: 4 },
  { id: 'sc-2', type: 'sentence-completion', questionCount: 4, minutes: 4 },
  { id: 'reading', type: 'reading', questionCount: 5, minutes: 15 },
  { id: 'rs-1', type: 'restatement', questionCount: 3, minutes: 6 },
  { id: 'rs-2', type: 'restatement', questionCount: 3, minutes: 6 },
  { id: 'sc-3', type: 'sentence-completion', questionCount: 4, minutes: 4 },
];
