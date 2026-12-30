import { useState } from 'react';
import { BANK } from '../data/bank';
import { EXAM_SECTIONS } from '../logic/examConfig';
import { estimateScore } from '../logic/scoring';
import { loadHistory } from '../storage';
import { Dialog } from './Dialog';
import { ExamInfoButton } from './ExamInfo';
import { formatDate } from './labels';
import { SettingsButton, type SettingsProps } from './SettingsButton';
import { ShareButton } from './ShareButton';
import type { Exam } from './useExam';
import { navigate } from './useRoute';

const QUESTIONS = EXAM_SECTIONS.reduce((sum, s) => sum + s.questionCount, 0);
const MINUTES = EXAM_SECTIONS.reduce((sum, s) => sum + s.minutes, 0);

export function Home({ exam, ...settingsProps }: SettingsProps & { exam: Exam }) {
  const [dialog, setDialog] = useState<'start' | 'discard' | null>(null);
  const history = loadHistory();
  const close = () => setDialog(null);

  return (
    <div className="home">
      <header className="band">
        <div className="band-inner">
          <div className="band-tools">
            <ExamInfoButton />
            <SettingsButton {...settingsProps} />
          </div>
          <h1>
            <span className="app-name" dir="ltr">Bina_Bina</span>
            <span className="purpose">הכנה למבחן אמירנט באנגלית</span>
          </h1>
          <p>סימולציות ותרגול עם הסברים בעברית. בחינם ובלי הרשמה.</p>
          <svg className="steps" viewBox="5 8 22 16" aria-hidden="true">
            <path d="M7 22h6v-6h6v-6h6" />
          </svg>
        </div>
      </header>

      <main className="home-body">
        {/* In each card the button covers the whole card, so a tap anywhere works. */}
        <div className="modes">
          <section className="mode">
            {/* A clock and one bar per section; the bars fill up during a simulation. */}
            <div className="mode-visual sections" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="12" />
                <path d="M12 6.5V12l3.5 2.5" />
              </svg>
              {EXAM_SECTIONS.map((section, i) => (
                <span key={section.id} className={i < (exam.attempt?.sections.length ?? 1) ? 'filled-bar' : ''} />
              ))}
            </div>
            <h2>{exam.attempt ? 'יש סימולציה פעילה' : 'סימולציה מלאה'}</h2>
            <p>
              {exam.attempt
                ? 'השעון ממשיך לרוץ גם כשהמסך הזה פתוח.'
                : `${QUESTIONS} שאלות ב-${EXAM_SECTIONS.length} פרקים, עד ${MINUTES} דקות, במבנה של המבחן.`}
            </p>
            <button
              type="button"
              className="button primary"
              onClick={() => (exam.attempt ? navigate('exam') : setDialog('start'))}
            >
              {exam.attempt ? 'המשך' : 'לסימולציה'}
            </button>
          </section>

          <section className="mode">
            <div className="mode-visual letters" dir="ltr" aria-hidden="true">
              <span>A</span>
              <span className="picked">✓</span>
              <span>C</span>
              <span>D</span>
            </div>
            <h2>תרגול לפי נושא</h2>
            <p>
              {exam.attempt
                ? 'התרגול ייפתח בסיום הסימולציה.'
                : 'בלי שעון. בוחרים נושא ורמה, ומקבלים הסבר אחרי כל תשובה.'}
            </p>
            <button
              type="button"
              className="button primary"
              disabled={exam.attempt !== null}
              onClick={() => navigate('practice')}
            >
              לבחירת נושא
            </button>
          </section>
        </div>
        {exam.attempt && (
          <button type="button" className="button" onClick={() => setDialog('discard')}>
            ביטול הסימולציה
          </button>
        )}

        <section className="card">
          <h2>סימולציות קודמות</h2>
          {history.length === 0 ? (
            <p className="muted">עוד אין תוצאות. הן יופיעו כאן אחרי הסימולציה הראשונה.</p>
          ) : (
            <ul className="history">
              {history.map((attempt) => {
                const { low, high } = estimateScore(attempt, BANK);
                return (
                  <li key={attempt.id}>
                    <a href={`#/results/${attempt.id}`}>
                      <span>{formatDate(attempt.startedAt)}</span>
                      <span>
                        ציון משוער <strong dir="ltr">{low}–{high}</strong>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <footer className="disclaimer">
          <h2>כדאי לדעת</h2>
          <ul>
            <li>
              זה כלי תרגול לא רשמי. הוא אינו קשור למרכז הארצי לבחינות ולהערכה (מאל״ו) ואינו מאושר על ידו.
            </li>
            <li>השאלות וההסברים נכתבו על ידי בינה מלאכותית, וייתכנו בהם טעויות.</li>
            <li>התוצאות נשמרות רק במכשיר הזה ולא נשלחות לשום מקום.</li>
          </ul>
          <ShareButton />
        </footer>
      </main>

      {dialog === 'start' && (
        <Dialog title="לפני שמתחילים" onClose={close}>
          <ul>
            <li>הרמה משתנה בין הפרקים לפי הביצועים שלך.</li>
            <li>לכל פרק שעון משלו, וזמן שנשאר לא עובר הלאה.</li>
            <li>אפשר לדלג, לסמן ולשנות תשובות בתוך הפרק, אבל לא לחזור לפרק קודם.</li>
            <li>אי אפשר לעצור את השעון, גם לא ברענון או ביציאה מהמסך.</li>
            <li>שאלה בלי תשובה נחשבת שגויה.</li>
          </ul>
          <div className="choices">
            <button
              type="button"
              className="button primary"
              onClick={() => {
                exam.start();
                navigate('exam');
              }}
            >
              התחלה עכשיו
            </button>
            <button type="button" className="button" onClick={close}>
              עוד לא
            </button>
          </div>
        </Dialog>
      )}
      {dialog === 'discard' && (
        <Dialog title="לבטל את הסימולציה?" onClose={close}>
          <p>התשובות שסימנת יימחקו ולא יחושב ציון.</p>
          <div className="choices">
            <button
              type="button"
              className="button danger"
              onClick={() => {
                exam.discard();
                close();
              }}
            >
              ביטול הסימולציה
            </button>
            <button type="button" className="button" onClick={close}>
              חזרה
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
