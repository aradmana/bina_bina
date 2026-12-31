import { useState } from 'react';
import { BANK } from '../data/bank';
import { WORDS } from '../data/words';
import { EXAM_SECTIONS } from '../logic/examConfig';
import { estimateScore } from '../logic/scoring';
import { loadHistory, loadWordMarks } from '../storage';
import { Dialog } from './Dialog';
import { ExamInfoButton } from './ExamInfo';
import { formatDate } from './labels';
import { InstallButton } from './InstallButton';
import { OfflineStatus } from './OfflineStatus';
import { SettingsButton, type SettingsProps } from './SettingsButton';
import { ShareButton } from './ShareButton';
import type { Exam } from './useExam';
import { navigate } from './useRoute';

const QUESTIONS = EXAM_SECTIONS.reduce((sum, s) => sum + s.questionCount, 0);
const MINUTES = EXAM_SECTIONS.reduce((sum, s) => sum + s.minutes, 0);

const CONTACT_PAGE = 'https://github.com/aradmana/bina_bina/issues/new';

export function Home({ exam, ...settingsProps }: SettingsProps & { exam: Exam }) {
  const [dialog, setDialog] = useState<'start' | 'discard' | null>(null);
  const history = loadHistory();
  const close = () => setDialog(null);
  const marks = loadWordMarks();
  const known = WORDS.filter((w) => marks[w.text] === true).length;
  const missed = WORDS.filter((w) => marks[w.text] === false).length;

  return (
    <div className="home">
      <header className="band">
        <div className="band-inner">
          <div className="topbar">
            <span className="brand">
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <rect width="32" height="32" rx="8" />
                <path d="M7 22h6v-6h6v-6h6" />
              </svg>
              <span dir="ltr">Bina & Tzuri</span>
            </span>
            <div className="band-tools">
              <ExamInfoButton />
              <SettingsButton {...settingsProps} />
            </div>
          </div>
          <div className="title">
            <h1>הכנה למבחן המיון באנגלית</h1>
            <p className="subtitle">סימולציות ותרגול לאמירנט</p>
          </div>
          <p>מאות שאלות באנגלית עם הסברים בעברית. אתר חינמי ולא רשמי, בלי הרשמה.</p>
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
                ? 'התרגול ואוצר המילים ייפתחו בסיום הסימולציה.'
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

          <section className="mode mode-wide">
            <div className="mode-visual word-cards" aria-hidden="true">
              <span lang="en">hope</span>
              <span>תקווה</span>
            </div>
            <h2>אוצר מילים</h2>
            <p>
              {known + missed === 0
                ? 'אלפי מילים ב-5 רמות. מסמנים מה ידעת ומה לא, ומתרגלים את מה שחסר.'
                : `מילים שידעת: ${known.toLocaleString()}. לתרגול: ${missed.toLocaleString()}.`}
            </p>
            <button
              type="button"
              className="button primary"
              disabled={exam.attempt !== null}
              onClick={() => navigate('vocabulary')}
            >
              לאוצר המילים
            </button>
          </section>
        </div>
        <OfflineStatus />
        <InstallButton />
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
          <h2>חשוב לדעת</h2>
          <ul>
            <li>
              <strong>פרויקט אישי.</strong> האתר נבנה לצורכי לימוד ותרגול אישיים. הוא חינמי, בלי פרסומות
              וללא מטרות רווח.
            </li>
            <li>
              <strong>הציון.</strong> הציון בסימולציה הוא הערכה בלבד, ואינו מנבא את הציון במבחן.
            </li>
            <li>
              <strong>השאלות.</strong> השאלות, ההסברים ורשימת המילים נכתבו במיוחד לאתר על ידי בינה
              מלאכותית. אלה אינן שאלות ממבחנים אמיתיים, וייתכנו טעויות גם בתרגומים.
            </li>
            <li>
              <strong>בלי אינטרנט.</strong> אחרי פתיחה אחת עם חיבור, האתר נשמר במכשיר ועובד גם בטיסה.
              באייפון כדאי להוסיף אותו למסך הבית (יש כפתור למעלה) ולפתוח אותו משם פעם אחת לפני הטיסה, כי
              Safari עלול למחוק נתונים של אתרים שלא נפתחו זמן מה.
            </li>
            <li>
              <strong>אחריות.</strong> האתר ניתן לשימוש כמות שהוא, והשימוש בו הוא באחריות המשתמשים. אין
              התחייבות לדיוק, לזמינות או לתוצאה במבחן. המידע הקובע הוא רק זה שמפרסם מאל״ו.
            </li>
            <li>
              <strong>פרטיות.</strong> אין הרשמה, והתוצאות וסימוני המילים נשמרים רק במכשיר הזה. האתר מאוחסן ב-GitHub,
              שעשויה לרשום פרטים טכניים כמו כתובת IP.
            </li>
            <li>
              <strong>לא רשמי.</strong> האתר אינו קשור למרכז הארצי לבחינות ולהערכה (מאל״ו) ואינו מאושר על
              ידו. השם ״אמירנט״ מופיע כאן רק כדי לתאר את המבחן שמתכוננים אליו.
            </li>
            <li>
              <strong>טעות או פגיעה בזכויות?</strong> אפשר{' '}
              <a href={CONTACT_PAGE} target="_blank" rel="noreferrer">
                לפנות דרך GitHub
              </a>{' '}
              (נדרש חשבון, והפנייה גלויה לכולם). תוכן בעייתי יתוקן או יוסר.
            </li>
          </ul>
          <ShareButton />
        </footer>
      </main>

      {dialog === 'start' && (
        <Dialog title="לפני שמתחילים" onClose={close}>
          <ul>
            <li>הרמה משתנה בין הפרקים לפי הביצועים שלך.</li>
            <li>הזמן מוקצב לכל פרק בנפרד, ולא ניתן לצבור זמן שנותר לפרקים הבאים.</li>
            <li>
              בתוך כל פרק אפשר לדלג על שאלות, לסמן אותן ולשנות תשובות. אחרי שעוברים לפרק הבא, אי אפשר
              לחזור לפרק קודם.
            </li>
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
