import { useState } from 'react';
import { EXAM_SECTIONS } from '../logic/examConfig';
import { Dialog } from './Dialog';
import { TYPE_HE } from './labels';

const OFFICIAL_PAGE = 'https://www.nite.org.il/other-tests/amirnet/tips/';

/** Button that explains the real exam. Facts checked on OFFICIAL_PAGE and its FAQ, December 2026. */
export function ExamInfoButton() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button type="button" className="button" onClick={() => setOpen(true)}>
        מבנה המבחן
      </button>
      {open && (
        <Dialog title="איך בנוי מבחן אמירנט?" onClose={close}>
          {/* First in the dialog, so it gets the focus and the dialog opens at its top. */}
          <button type="button" className="icon dialog-close" aria-label="סגירה" onClick={close}>
            ✕
          </button>
          <p>המבחן ממוחשב, אורך כ-50 דקות וכולל 7 או 8 פרקים. ששת הראשונים קבועים:</p>
          <table className="exam-table">
            <thead>
              <tr>
                <th>פרק</th>
                <th>סוג</th>
                <th>שאלות</th>
                <th>דקות</th>
              </tr>
            </thead>
            <tbody>
              {EXAM_SECTIONS.map((section, i) => (
                <tr key={section.id}>
                  <td>{i + 1}</td>
                  <td>{TYPE_HE[section.type]}</td>
                  <td>{section.questionCount}</td>
                  <td>{section.minutes}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3>סוגי השאלות</h3>
          <ul>
            <li>השלמת משפטים: בוחרים את המילה או הביטוי שמתאימים לחסר במשפט.</li>
            <li>הבנת הנקרא: קוראים קטע ועונים על שאלות עליו.</li>
            <li>ניסוח מחדש: בוחרים את המשפט ששומר על משמעות המשפט המקורי.</li>
          </ul>

          <h3>הסוף: חלק ניסיוני</h3>
          <p>
            אחרי ששת הפרקים מקבלים שני פרקים קצרים (3 עד 7 דקות כל אחד) או מטלת כתיבה אחת של 12 דקות. אי
            אפשר לבחור מה מקבלים. טעות בחלק הזה לא מורידה את הציון, והצלחה יכולה להוסיף עד 2 נקודות.
          </p>

          <h3>הזמן והתשובות</h3>
          <ul>
            <li>הזמן מוקצב לכל פרק בנפרד, ולא ניתן לצבור זמן שנותר לפרקים הבאים. אין הפסקות.</li>
            <li>
              בתוך כל פרק אפשר לדלג על שאלות, לסמן אותן ולשנות תשובות. אחרי שעוברים לפרק הבא, אי אפשר
              לחזור לפרק קודם.
            </li>
            <li>אפשר לעבור לפרק הבא לפני שהזמן נגמר רק אחרי שעונים על כל השאלות.</li>
            <li>שאלה בלי תשובה נחשבת טעות, ולכן כדאי לנחש.</li>
          </ul>

          <h3>הרמה והציון</h3>
          <p>
            הפרק הראשון ברמה בינונית. אחרי כל פרק המחשב מתאים את רמת הפרק הבא לתשובות שלך, והציון מביא
            את זה בחשבון. הציון נע בין 50 ל-150, וכל מוסד לימודים קובע לפיו את רמת האנגלית.
          </p>

          <h3>ומה באתר הזה?</h3>
          <p>
            הסימולציה כאן כוללת את ששת הפרקים הקבועים, בלי החלק הניסיוני. התאמת הרמה והציון הם הערכה
            שלנו, כי השיטה המדויקת של המבחן לא פורסמה.
          </p>

          <p className="notice">
            המידע נבדק באתר מאל״ו בדצמבר 2026. המבחן צפוי להשתנות בהדרגה החל מ-2027, ולכן כדאי לבדוק את{' '}
            <a href={OFFICIAL_PAGE} target="_blank" rel="noreferrer">
              ההנחיות הרשמיות
            </a>{' '}
            לפני המבחן.
          </p>
          <button type="button" className="button primary wide" onClick={close}>
            הבנתי
          </button>
        </Dialog>
      )}
    </>
  );
}
