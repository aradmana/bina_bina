import { useState } from 'react';
import type { Settings } from '../storage';
import { Dialog } from './Dialog';

export interface SettingsProps {
  settings: Settings;
  onSettings: (settings: Settings) => void;
}

const SIZES = ['רגיל', 'גדול', 'גדול מאוד'];

export function SettingsButton({ settings, onSettings }: SettingsProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="icon" aria-label="הגדרות תצוגה" onClick={() => setOpen(true)}>
        Aa
      </button>
      {open && (
        <Dialog title="תצוגה" onClose={() => setOpen(false)}>
          <div dir="rtl" lang="he">
            <p>גודל טקסט</p>
            <div className="choices">
              {SIZES.map((label, size) => (
                <button
                  key={label}
                  type="button"
                  className="button"
                  aria-pressed={settings.textSize === size}
                  onClick={() => onSettings({ ...settings, textSize: size })}
                >
                  {label}
                </button>
              ))}
            </div>
            <p>ערכת צבעים</p>
            <div className="choices">
              <button
                type="button"
                className="button"
                aria-pressed={settings.theme === 'light'}
                onClick={() => onSettings({ ...settings, theme: 'light' })}
              >
                בהירה
              </button>
              <button
                type="button"
                className="button"
                aria-pressed={settings.theme === 'dark'}
                onClick={() => onSettings({ ...settings, theme: 'dark' })}
              >
                כהה
              </button>
            </div>
            <button type="button" className="button primary wide" onClick={() => setOpen(false)}>
              סגירה
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
