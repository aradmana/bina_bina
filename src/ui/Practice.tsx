import { useState } from 'react';
import { findWordMark } from '../data/words';
import { BANK } from '../data/bank';
import { LEVELS, pickSet } from '../logic/adaptivity';
import { personalQuestionLevel, personalSetLevel } from '../logic/personalLevel';
import type { Level, QuestionSet, QuestionType } from '../logic/types';
import type { WordMarks } from '../logic/vocabulary';
import { loadSeenSets, loadWordMarks, markSetsSeen } from '../storage';
import { LEVEL_HE, TYPE_EN, TYPE_HE } from './labels';
import { QuestionFooter, QuestionToolbar } from './QuestionNav';
import { SettingsButton, type SettingsProps } from './SettingsButton';
import { SetView } from './SetView';
import { navigate } from './useRoute';

const TYPES = Object.keys(TYPE_HE) as QuestionType[];

export function Practice(props: SettingsProps) {
  const [type, setType] = useState<QuestionType>('sentence-completion');
  const [level, setLevel] = useState<Level>('medium');
  const [set, setSet] = useState<QuestionSet | null>(null);
  const [marks] = useState(loadWordMarks);
  // The same questions, each set at the level that fits the words this user knows.
  const [personalBank] = useState(() =>
    BANK.map((s) => ({ ...s, level: personalSetLevel(s, (word) => findWordMark(word, marks)) })),
  );

  const open = () => {
    const next = pickSet(personalBank, type, level, [], loadSeenSets(), Math.random);
    markSetsSeen([next.id]); // so simulations prefer other sets
    setSet(next);
  };

  if (set) {
    // The key starts a clean session for each set.
    return (
      <PracticeSession
        key={set.id}
        set={set}
        marks={marks}
        hasOtherSets={personalBank.some(
          (s) => s.type === set.type && s.level === set.level && s.id !== set.id,
        )}
        onNew={open}
        onExit={() => setSet(null)}
        {...props}
      />
    );
  }

  return (
    <div className="page">
      <header className="page-header">
        <button type="button" className="button" onClick={() => navigate('')}>
          → לדף הבית
        </button>
        <SettingsButton {...props} />
      </header>
      <h1>תרגול לפי נושא</h1>
      <p className="muted">ללא הגבלת זמן, עם הסבר מייד לאחר כל תשובה.</p>
      <section className="card">
        <h2>נושא</h2>
        <div className="choices">
          {TYPES.map((t) => (
            <button key={t} type="button" className="button" aria-pressed={t === type} onClick={() => setType(t)}>
              {TYPE_HE[t]}
            </button>
          ))}
        </div>
        <h2>רמה</h2>
        <div className="choices">
          {LEVELS.map((l) => (
            <button key={l} type="button" className="button" aria-pressed={l === level} onClick={() => setLevel(l)}>
              {LEVEL_HE[l]}
            </button>
          ))}
        </div>
        {type === 'sentence-completion' && Object.keys(marks).length > 0 && (
          <p className="muted">רמת השאלות מותאמת גם למילים שסימנת באוצר המילים.</p>
        )}
        <button type="button" className="button primary wide" onClick={open}>
          התחלת תרגול
        </button>
      </section>
    </div>
  );
}

interface SessionProps extends SettingsProps {
  set: QuestionSet;
  marks: WordMarks;
  hasOtherSets: boolean;
  onNew: () => void;
  onExit: () => void;
}

function PracticeSession({ set, marks, hasOtherSets, onNew, onExit, ...settingsProps }: SessionProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const question = set.questions[index];
  const chosen = answers[question.id];
  const done = set.questions.every((q) => answers[q.id] !== undefined);
  const correct = set.questions.filter((q) => answers[q.id] === q.correct).length;
  const personalLevel = personalQuestionLevel(question, (word) => findWordMark(word, marks));

  return (
    <div className="exam" dir="ltr" lang="en">
      <header className="exam-header">
        <button type="button" className="icon" aria-label="Exit practice" onClick={onExit}>
          ✕
        </button>
        <div className="exam-title">
          <strong>Practice</strong>
          <span className="muted">
            {personalLevel === question.level
              ? `${TYPE_EN[set.type]} · ${question.level}`
              : `${question.level} · for you: ${personalLevel}`}
          </span>
        </div>
        <SettingsButton {...settingsProps} />
      </header>
      <QuestionToolbar
        questions={set.questions}
        current={index}
        answers={answers}
        onGoTo={setIndex}
      />
      {done && (
        <p className="notice" role="status" dir="rtl" lang="he">
          סיימת! ענית נכון על {correct} מתוך {set.questions.length} שאלות.
        </p>
      )}
      <SetView
        set={set}
        index={index}
        chosen={chosen}
        reveal={chosen !== undefined}
        onChoose={(option) => setAnswers({ ...answers, [question.id]: option })}
      />
      <QuestionFooter current={index} count={set.questions.length} onGoTo={setIndex}>
        {done && (
          <button type="button" className="button primary push" onClick={hasOtherSets ? onNew : onExit}>
            {hasOtherSets ? 'Another set' : 'Done'}
          </button>
        )}
      </QuestionFooter>
    </div>
  );
}
