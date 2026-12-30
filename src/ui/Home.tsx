import { useState } from 'react';
import { BANK } from '../data/bank';
import { EXAM_SECTIONS } from '../logic/examConfig';
import { estimateScore } from '../logic/scoring';
import { loadHistory } from '../storage';
import { Dialog } from './Dialog';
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
    <div className="page">
      <header className="page-header">
        <span className="brand">
          <img src="./favicon.svg" alt="" width="36" height="36" /> Bina_Bina
        </span>
        <SettingsButton {...settingsProps} />
      </header>
      <h1>תרגול לאמירנט, צעד אחר צעד</h1>
      <p>
        אמירנט הוא מבחן המיון באנגלית למוסדות להשכלה גבוהה. אפשר לתרגל כאן סוג שאלה אחד, או לעשות
        סימולציה מלאה עם שעון. בחינם ובלי הרשמה.
      </p>

      <section className="card hero">
        {exam.attempt ? (
          <>
            <h2>יש סימולציה פעילה</h2>
            <p>השעון ממשיך לרוץ גם כשהמסך הזה פתוח.</p>
            <div className="choices">
              <button type="button" className="button primary" onClick={() => navigate('exam')}>
                המשך הסימולציה
              </button>
              <button type="button" className="button" onClick={() => setDialog('discard')}>
                ביטול הסימולציה
              </button>
            </div>
          </>
        ) : (
          <>
            <h2>סימולציה מלאה</h2>
            <p>
              {EXAM_SECTIONS.length} פרקים, {QUESTIONS} שאלות, עד {MINUTES} דקות. הרמה משתנה בין הפרקים
              לפי הביצועים שלך.
            </p>
            <button type="button" className="button primary" onClick={() => setDialog('start')}>
              התחלת סימולציה
            </button>
          </>
        )}
      </section>

      <section className="card">
        <h2>תרגול לפי סוג</h2>
        <p>בלי שעון, עם הסבר בעברית אחרי כל תשובה.</p>
        <button
          type="button"
          className="button"
          disabled={exam.attempt !== null}
          onClick={() => navigate('practice')}
        >
          בחירת תרגול
        </button>
        {exam.attempt && <p className="muted">התרגול ייפתח בסיום הסימולציה.</p>}
      </section>

      <section className="card">
        <h2>סימולציות קודמות</h2>
        {history.length === 0 && <p className="muted">עוד אין תוצאות. הן יופיעו כאן אחרי הסימולציה הראשונה.</p>}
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

      {dialog === 'start' && (
        <Dialog title="לפני שמתחילים" onClose={close}>
          <ul>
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
