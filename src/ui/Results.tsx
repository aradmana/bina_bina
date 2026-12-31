import { BANK } from '../data/bank';
import { findSet } from '../logic/attempt';
import { EXAM_SECTIONS } from '../logic/examConfig';
import { estimateScore, resultsByType } from '../logic/scoring';
import type { Attempt, Question, SectionState } from '../logic/types';
import { formatDate, formatDuration, LEVEL_HE, TYPE_HE } from './labels';
import { QuestionView } from './QuestionView';
import { SettingsButton, type SettingsProps } from './SettingsButton';
import { PassageText } from './SetView';
import { questionToSpeech, passageToSpeech, ReadAloudButton } from './speech';
import { navigate } from './useRoute';

export function Results({ attempt, ...settingsProps }: SettingsProps & { attempt: Attempt }) {
  const { low, high } = estimateScore(attempt, BANK);
  return (
    <div className="page">
      <header className="page-header">
        <button type="button" className="button" onClick={() => navigate('')}>
          → לדף הבית
        </button>
        <SettingsButton {...settingsProps} />
      </header>
      <h1>תוצאות הסימולציה</h1>
      <p className="muted">{formatDate(attempt.startedAt)}</p>

      <section className="card score">
        <h2>ציון משוער</h2>
        <p className="score-range" dir="ltr">
          {low}–{high}
        </p>
        <p>
          הערכה לא רשמית בסולם 50–150. היא מחושבת בנוסחה פשוטה, <strong>אינה מכוילת לפי המבחן האמיתי</strong>{' '}
          ואינה מנבאת את הציון בו.
        </p>
      </section>

      <section className="card">
        <h2>לפי סוג שאלה</h2>
        {resultsByType(attempt, BANK).map(({ type, correct, total }) => (
          <div key={type} className="type-result">
            <span>{TYPE_HE[type]}</span>
            <span>
              {correct} מתוך {total}
            </span>
            <progress value={correct} max={total} aria-label={TYPE_HE[type]} />
          </div>
        ))}
      </section>

      <section className="card">
        <h2>זמן לפי פרק</h2>
        <ol className="times">
          {attempt.sections.map((section, i) => (
            <li key={section.configId}>
              <span>
                {i + 1}. {TYPE_HE[section.type]}{' '}
                <span className="muted">({LEVEL_HE[section.level]})</span>
              </span>
              <span>
                {section.expired && <span className="muted">הזמן תם · </span>}
                <span dir="ltr">
                  {formatDuration(section.finishedAt! - section.startedAt)} /{' '}
                  {formatDuration(section.endsAt - section.startedAt)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <h2>סקירת השאלות</h2>
      {attempt.sections.map((section, i) => (
        <SectionReview key={section.configId} section={section} number={i + 1} />
      ))}
      {attempt.sections.length < EXAM_SECTIONS.length && <p>הסימולציה לא הושלמה.</p>}
    </div>
  );
}

function SectionReview({ section, number }: { section: SectionState; number: number }) {
  const set = findSet(BANK, section.setId);
  return (
    <section className="card">
      <h3>
        פרק {number}: {TYPE_HE[section.type]}
      </h3>
      {!set && <p>השאלות של הפרק הזה הוסרו מהמאגר.</p>}
      {set?.passage && (
        <details>
          <summary>הקטע לקריאה</summary>
          <div className="review-tools">
            <ReadAloudButton text={passageToSpeech(set.passage)} />
          </div>
          <PassageText passage={set.passage} />
        </details>
      )}
      {set?.questions.map((question, i) => (
        <QuestionReview
          key={question.id}
          question={question}
          number={i + 1}
          chosen={section.answers[question.id]}
        />
      ))}
    </section>
  );
}

interface ReviewProps {
  question: Question;
  number: number;
  chosen: number | undefined;
}

function QuestionReview({ question, number, chosen }: ReviewProps) {
  const isCorrect = chosen === question.correct;
  const status = chosen === undefined ? 'ללא תשובה' : isCorrect ? '✓ נכון' : '✗ שגוי';
  return (
    <details>
      <summary>
        שאלה {number} <span className={isCorrect ? 'status good' : 'status bad'}>{status}</span>
      </summary>
      <div className="review-tools">
        <ReadAloudButton text={questionToSpeech(question)} />
      </div>
      <QuestionView question={question} chosen={chosen} reveal />
    </details>
  );
}
