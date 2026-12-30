import type { QuestionSet } from '../logic/types';
import reading from './questions/reading.json';
import restatement from './questions/restatement.json';
import sentenceCompletion from './questions/sentence-completion.json';
import { bankSchema } from './schema';

/** Validated once at startup: a broken question file fails loudly instead of mid-exam. */
export const BANK: QuestionSet[] = bankSchema.parse([
  ...sentenceCompletion,
  ...restatement,
  ...reading,
]);
