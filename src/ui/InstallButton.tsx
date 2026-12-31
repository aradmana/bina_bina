import { useEffect, useState } from 'react';
import { Dialog } from './Dialog';

/** Not in TypeScript's DOM types, because only some browsers have it. */
interface InstallPrompt extends Event {
  prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// The browser may send the event before React starts, so listen as soon as this file loads.
let savedPrompt: InstallPrompt | null = null;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault(); // our button replaces the browser's own banner
  savedPrompt = event as InstallPrompt;
});

const isInstalled = () =>
  (window.matchMedia?.('(display-mode: standalone)').matches ?? false) ||
  (navigator as { standalone?: boolean }).standalone === true; // iPhone

// An iPad says it is a Mac, but no Mac has a touch screen.
const isApplePhone = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);
const isAndroid = () => navigator.userAgent.includes('Android');

/** Installs directly where the browser allows it. On other phones it shows the steps. */
export function InstallButton() {
  const [prompt, setPrompt] = useState(savedPrompt);
  const [installed, setInstalled] = useState(isInstalled);
  const [showSteps, setShowSteps] = useState(false);

  useEffect(() => {
    const onPrompt = () => setPrompt(savedPrompt);
    const onInstalled = () => setInstalled(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed || (!prompt && !isApplePhone() && !isAndroid())) return null;

  const install = async () => {
    if (!prompt) {
      setShowSteps(true);
      return;
    }
    // A prompt works only once. If the user refuses, the browser may send a new one later.
    savedPrompt = null;
    setPrompt(null);
    const { outcome } = await prompt.prompt();
    if (outcome === 'accepted') setInstalled(true);
  };

  return (
    <div className="install">
      <button type="button" className="button" onClick={install}>
        הוספה למסך הבית
      </button>
      {showSteps && (
        <Dialog title="הוספה למסך הבית" onClose={() => setShowSteps(false)}>
          {isApplePhone() ? (
            <>
              <p>באייפון ההוספה נעשית ידנית, מתוך דפדפן Safari:</p>
              <ol>
                <li>לוחצים על כפתור השיתוף (ריבוע עם חץ כלפי מעלה). אם הוא אינו מופיע, הוא נמצא בתפריט ⋯.</li>
                <li>גוללים מטה ובוחרים ״הוספה למסך הבית״.</li>
                <li>מאשרים, ופותחים את האתר מהסמל החדש פעם אחת עם חיבור לאינטרנט.</li>
              </ol>
              <p className="muted">
                מומלץ לעשות זאת לפני שמתחילים לתרגל. כשפותחים את האתר מהסמל החדש, הוא מתחיל מאפס:
                תוצאות ומילים שסימנת קודם ב-Safari לא יופיעו בו.
              </p>
            </>
          ) : (
            <ol>
              <li>פותחים את תפריט הדפדפן (⋮ או ☰).</li>
              <li>בוחרים ״הוספה למסך הבית״ או ״התקנת האפליקציה״.</li>
              <li>מאשרים, ופותחים את האתר מהסמל החדש פעם אחת עם חיבור לאינטרנט.</li>
            </ol>
          )}
          <button type="button" className="button primary" onClick={() => setShowSteps(false)}>
            הבנתי
          </button>
        </Dialog>
      )}
    </div>
  );
}
