# Bina & Tzuri - AMIRNET practice app

The site was called Bina_Bina. The repository, the URL and the cache name in `public/sw.js` keep
`bina_bina`, because renaming the repository would break links that people already have.

Unofficial web app for practicing AMIRNET, the Israeli English placement test.
Not affiliated with NITE. Keep the code simple and readable for someone new to web development.
The interface is Hebrew; code, comments and docs are in English.

## Commands
- `npm run dev` - dev server
- `npm run dev:phone` - dev server on the local network, for a phone on the same Wi-Fi.
  It replaces `npm run dev` (same port 5173); Vite allows one dev server per project
- `npm test` - all tests (Vitest)
- `npm run build` - type check + production build into `dist/`

## Exam format (source: nite.org.il, checked December 2026)
Six core sections, 23 questions, 39 minutes, in this order:

| # | Type | Questions | Minutes |
|---|------|-----------|---------|
| 1 | Sentence Completion | 4 | 4 |
| 2 | Sentence Completion | 4 | 4 |
| 3 | Reading Comprehension (1 passage) | 5 | 15 |
| 4 | Restatement | 3 | 6 |
| 5 | Restatement | 3 | 6 |
| 6 | Sentence Completion | 4 | 4 |

The real test then adds two short experimental sections or one 12-minute writing task.
They cannot lower the score and can add up to 2 points. NITE announced gradual changes from 2027.
`src/ui/ExamInfo.tsx` explains all this to users: when the format changes, update it and its check date.
These are not built. Sections are configuration (`src/logic/examConfig.ts`) so they can be added.

## Exam rules
- 4 options per question, one correct.
- Each section has its own countdown; unused time does not carry over.
- Within a section: move freely, skip, flag, change answers.
- "Next Section" is enabled only when every question is answered. No going back.
- On expiry, answers are kept and the exam advances. Unanswered counts as wrong.
- No feedback during a simulation. Opening instructions does not stop the clock.
- The timer derives from a stored end timestamp. Refreshing or switching tabs never pauses it.
  If several sections expired while the app was closed, they all expire, back to back.

## Adaptivity (our approximation; the official algorithm is not public)
Between sections only. Section 1 is medium. >= 75% correct: up a level; <= 40%: down; else stay.
Never repeat a question within an attempt; prefer sets not seen before, then least recently seen.

## Score (unofficial estimate)
`50 + 100 * (sum of weights of correct answers / 65)`, easy=1, medium=2, hard=3.
65 = best path (4 medium + 19 hard). Shown rounded, as a +/-8 range clamped to 50-150.

## Architecture
- `src/logic/` - pure TypeScript, no React, no DOM, time and randomness passed in as arguments
  - `types.ts` shared types; `examConfig.ts` section list
  - `adaptivity.ts` level changes and set selection (the only place that knows this policy)
  - `attempt.ts` exam state machine: every function returns a new `Attempt`
  - `scoring.ts` score estimate and result breakdown
- `src/data/` - question bank JSON, Zod schema (`schema.ts`), loader (`bank.ts`)
- `src/storage.ts` - the only file that touches localStorage
- `src/ui/` - React components; menus/results are Hebrew RTL, exam content is English LTR
- `tests/` - Vitest

## Phone support
Must work equally well on desktop and phones: Android Chrome and iPhone Safari, in the browser.
- Every screen works from 360px wide: touch targets of at least 44px, no horizontal scrolling,
  no hover-only actions, iPhone safe areas respected.
- Reading on a phone uses Passage / Questions tabs that keep scroll position; timer stays visible.
- A read-aloud button reads the current question or passage (or the selected text, if any).
- The phone dev server is plain HTTP on the LAN: do not depend on APIs that need a secure context
  (for example `crypto.randomUUID`).
- Check screens at 360x800 and 390x844. That is not a test on real devices; say so.

## Publishing
Public static site on GitHub Pages. `.github/workflows/deploy.yml` tests, builds and deploys every
push to `main`, so pushing publishes: ask the owner before pushing.
- Relative `base` and hash routing: works under a sub-path, and a refresh never gives a 404.
- `VITE_SITE_URL` (default in `.env`) is the absolute address for link previews; the workflow sets it.
- `public/sw.js` gives offline support: network first for the page, cache first for hashed files.
  It must never reload an open page, because a simulation may be running.
- Never rename or delete question sets: a saved attempt refers to them by id, and an active attempt
  with a missing set is discarded.
- Nothing private in the repository: no secrets, no local paths, no personal details, no PROMPT.md.
- The home screen notes say: personal non-profit project, unofficial, AI-written questions that may
  contain mistakes, estimated score, no warranty, privacy (results stay on the device; GitHub hosts
  the site), and how to report a problem. Keep them true when features change (for example ads,
  analytics or accounts).

## Question bank rules
- Original questions only. Never copy or closely paraphrase NITE or prep companies.
- One defensible answer; distractors share its grammatical form; varied correct positions;
  the correct option must not be consistently the longest.
- `explanation` is an array of 4 Hebrew strings, one per option, in option order.
- Sentence Completion text marks the blank with `____` (four underscores).
- Do not invent studies, statistics or facts about real people.
