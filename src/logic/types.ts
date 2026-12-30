export type QuestionType = 'sentence-completion' | 'restatement' | 'reading';
export type Level = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string;
  type: QuestionType;
  level: Level;
  /** Sentence with a ____ blank, original sentence to restate, or reading question. */
  text: string;
  options: string[];
  /** Index of the correct option, 0-3. */
  correct: number;
  /** Hebrew, one entry per option: why it is right or wrong. */
  explanation: string[];
}

export interface Passage {
  title: string;
  paragraphs: string[];
}

/** The unit the exam hands out: all questions of one section. */
export interface QuestionSet {
  id: string;
  type: QuestionType;
  level: Level;
  passage?: Passage;
  questions: Question[];
}

export interface SectionConfig {
  id: string;
  type: QuestionType;
  questionCount: number;
  minutes: number;
}

/** One section of an attempt. All times are epoch milliseconds. */
export interface SectionState {
  configId: string;
  type: QuestionType;
  level: Level;
  setId: string;
  startedAt: number;
  endsAt: number;
  finishedAt: number | null;
  /** True when the section ended because its time ran out. */
  expired: boolean;
  currentIndex: number;
  /** Question id -> chosen option index. */
  answers: Record<string, number>;
  /** Ids of flagged questions. */
  flagged: string[];
}

/** The last entry of `sections` is the active one until `finishedAt` is set. */
export interface Attempt {
  id: string;
  startedAt: number;
  finishedAt: number | null;
  sections: SectionState[];
}
