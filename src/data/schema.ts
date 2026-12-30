import { z } from 'zod';

const type = z.enum(['sentence-completion', 'restatement', 'reading']);
const level = z.enum(['easy', 'medium', 'hard']);
const text = z.string().trim().min(1);

export const BLANK = '____';
const QUESTIONS_PER_SET = { 'sentence-completion': 4, restatement: 3, reading: 5 };

const questionSchema = z
  .strictObject({
    id: text,
    type,
    level,
    text,
    options: z.array(text).length(4),
    correct: z.number().int().min(0).max(3),
    explanation: z.array(text.regex(/[\u0590-\u05FF]/, 'must be in Hebrew')).length(4),
  })
  .refine((q) => new Set(q.options).size === 4, 'options must be different')
  .refine(
    (q) => q.type !== 'sentence-completion' || q.text.split(BLANK).length === 2,
    'sentence completion needs exactly one blank',
  );

const setSchema = z
  .strictObject({
    id: text,
    type,
    level,
    passage: z.strictObject({ title: text, paragraphs: z.array(text).min(1) }).optional(),
    questions: z.array(questionSchema),
  })
  .refine((s) => s.questions.length === QUESTIONS_PER_SET[s.type], 'wrong number of questions')
  .refine(
    (s) => s.questions.every((q) => q.type === s.type && q.level === s.level),
    'questions must match the type and level of their set',
  )
  .refine((s) => (s.type === 'reading') === (s.passage !== undefined), 'only reading has a passage');

export const bankSchema = z.array(setSchema).refine((sets) => {
  const ids = sets.flatMap((s) => [s.id, ...s.questions.map((q) => q.id)]);
  return new Set(ids).size === ids.length;
}, 'ids must be unique');
