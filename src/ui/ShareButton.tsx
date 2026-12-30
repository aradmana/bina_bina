import { useState } from 'react';

/** Opens the phone's share sheet, or copies the link where sharing is not available. */
export function ShareButton() {
  const [message, setMessage] = useState('');
  const url = window.location.origin + window.location.pathname;

  const share = async () => {
    if (navigator.share) {
      // Rejects when the user closes the share sheet, which is fine.
      await navigator.share({ title: document.title, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage('הקישור הועתק');
    } catch {
      setMessage(url); // no clipboard access: show the link so it can be copied by hand
    }
  };

  return (
    <>
      <button type="button" className="button" onClick={share}>
        שיתוף האתר
      </button>
      <span role="status" className="muted share-message">
        {message}
      </span>
    </>
  );
}
